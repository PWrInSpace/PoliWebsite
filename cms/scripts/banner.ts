// Prints a "ready" banner after `pnpm cms:up`.
import { execFileSync } from "node:child_process";
import { styleText } from "node:util";

interface ComposeConfig {
  services: {
    directus: {
      environment: {
        PUBLIC_URL: string;
        ADMIN_EMAIL: string;
        ADMIN_PASSWORD: string;
        ADMIN_TOKEN: string;
      };
    };
  };
}

interface ServerInfo {
  data: { version: string };
}

const composeConfig = execFileSync(
  "docker",
  ["compose", "-f", "cms/docker-compose.yml", "config", "--format", "json"],
  {
    encoding: "utf8",
  },
);
const { PUBLIC_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_TOKEN } = (
  JSON.parse(composeConfig) as ComposeConfig
).services.directus.environment;

const version = await getVersion();

console.log(`
  ${styleText(["bold", "magenta"], "DIRECTUS")} ${version}  ${styleText("dim", "ready")}

  ${info("Panel:", link(`${PUBLIC_URL}/admin`))}
  ${info("API:", link(PUBLIC_URL))}
  ${info("Login:", `${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`)}
  ${info("Token:", ADMIN_TOKEN)}

  ${command("cms:logs", "follow Directus logs")}
  ${command("cms:down", "stop (data is kept)")}
  ${command("cms:down -v", "stop and wipe data")}
`);

function info(label: string, value: string): string {
  return `${styleText("green", "➜")}  ${styleText("bold", label.padEnd(7))}${value}`;
}

function link(text: string): string {
  return styleText("cyan", text);
}

function command(script: string, description: string): string {
  return `   ${styleText("cyan", `pnpm ${script}`.padEnd(20))}${styleText("dim", description)}`;
}

async function getVersion(): Promise<string> {
  const endpoint = `${PUBLIC_URL}/server/info`;
  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) {
      return unknownVersion(
        `${endpoint} returned HTTP ${String(response.status)}`,
      );
    }
    const { data } = (await response.json()) as ServerInfo;
    return styleText("magenta", `v${data.version}`);
  } catch (error) {
    return unknownVersion(`${endpoint}: ${describeError(error)}`);
  }
}

// fetch wraps network errors: the useful part (e.g. ECONNREFUSED) is in error.cause.
function describeError(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  const cause = error.cause as { code?: string } | undefined;
  return cause?.code ?? error.message;
}

function unknownVersion(reason: string): string {
  return styleText("yellow", `(version unknown: ${reason})`);
}
