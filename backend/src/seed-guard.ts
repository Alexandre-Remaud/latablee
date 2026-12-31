const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"])

export function assertSeedAllowed(uri: string, nodeEnv?: string): void {
  const hosts = uri
    .replace(/^mongodb(\+srv)?:\/\//, "")
    .split(/[/?]/)[0]
    .split("@")
    .pop()!
    .split(",")
    .map((host) => host.replace(/:\d+$/, ""))

  if (
    nodeEnv === "production" ||
    !hosts.every((host) => LOCAL_HOSTS.has(host))
  ) {
    throw new Error(
      "Seed refusé : il vide la base et ne s'exécute que sur une MongoDB locale, hors production"
    )
  }
}
