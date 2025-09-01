const request = require("supertest");

// Byt URL till din Replit-apps publika adress
const BASE_URL = "https://ditt-projekt.username.repl.co";

const pages = [
  { path: "/", expectText: "Mira" },
  { path: "/coaching", expectText: "Coaching" },
  { path: "/rost-chat", expectText: "Röst" },
  { path: "/planering", expectText: "Planering" },
  { path: "/blogg", expectText: "Blogg" }
];

describe("Lanseringstest – rapporterar bara", () => {
  pages.forEach(page => {
    it(`ska svara på ${page.path}`, async () => {
      const res = await request(BASE_URL).get(page.path);
      console.log(
        `Sida ${page.path} → Status: ${res.statusCode}, Längd: ${res.text.length}`
      );
      expect(res.statusCode).toBe(200);
      expect(res.text).toContain(page.expectText);
    });
  });
});