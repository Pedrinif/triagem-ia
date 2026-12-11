import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarApp } from "./app.js";

describe("GET /saude", () => {
  let servidor: ReturnType<ReturnType<typeof criarApp>["listen"]>;
  let url: string;

  beforeAll(async () => {
    servidor = criarApp().listen(0); // porta 0 = o sistema escolhe uma livre
    await new Promise((ok) => servidor.once("listening", ok));
    url = `http://localhost:${(servidor.address() as AddressInfo).port}`;
  });

  afterAll(() => {
    servidor.close();
  });

  it("responde status ok", async () => {
    const resposta = await fetch(`${url}/saude`);
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ status: "ok" });
  });
});
