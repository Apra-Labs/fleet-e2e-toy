import request from "supertest";
import app from "../src/app";
import { noteStore } from "../src/models/note";

beforeEach(() => {
  noteStore.clear();
});

describe("GET /api/notes", () => {
  it("returns empty array when no notes exist", async () => {
    const res = await request(app).get("/api/notes");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("returns all notes", async () => {
    await request(app)
      .post("/api/notes")
      .send({ title: "First", content: "Content 1", tags: ["a"] });
    await request(app)
      .post("/api/notes")
      .send({ title: "Second", content: "Content 2", tags: ["b"] });

    const res = await request(app).get("/api/notes");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it("filters by tag", async () => {
    await request(app)
      .post("/api/notes")
      .send({ title: "Tagged", content: "Body", tags: ["work"] });
    await request(app)
      .post("/api/notes")
      .send({ title: "Untagged", content: "Body", tags: ["personal"] });

    const res = await request(app).get("/api/notes?tag=work");
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe("Tagged");
  });

  it("searches by query string", async () => {
    await request(app)
      .post("/api/notes")
      .send({ title: "Meeting notes", content: "Discuss project", tags: [] });
    await request(app)
      .post("/api/notes")
      .send({ title: "Shopping list", content: "Milk, eggs", tags: [] });

    const res = await request(app).get("/api/notes?q=meeting");
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe("Meeting notes");
  });
});

describe("GET /api/notes/:id", () => {
  it("returns 404 for non-existent note", async () => {
    const res = await request(app).get("/api/notes/does-not-exist");
    expect(res.status).toBe(404);
  });

  it("returns a note by ID", async () => {
    const create = await request(app)
      .post("/api/notes")
      .send({ title: "Find me", content: "Here", tags: [] });

    const res = await request(app).get(`/api/notes/${create.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Find me");
  });
});

describe("POST /api/notes", () => {
  it("creates a note and returns 201", async () => {
    const res = await request(app)
      .post("/api/notes")
      .send({ title: "New note", content: "Body text", tags: ["test"] });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe("New note");
    expect(res.body.createdAt).toBeDefined();
  });

  it("returns 400 for invalid input", async () => {
    const res = await request(app).post("/api/notes").send({ content: "No title" });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});

describe("PUT /api/notes/:id", () => {
  it("updates an existing note", async () => {
    const create = await request(app)
      .post("/api/notes")
      .send({ title: "Original", content: "Old", tags: [] });

    const res = await request(app)
      .put(`/api/notes/${create.body.id}`)
      .send({ title: "Updated" });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Updated");
    expect(res.body.content).toBe("Old");
  });

  it("returns 404 for non-existent note", async () => {
    const res = await request(app)
      .put("/api/notes/no-such-id")
      .send({ title: "Nope" });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/notes/:id", () => {
  it("deletes a note and returns 204", async () => {
    const create = await request(app)
      .post("/api/notes")
      .send({ title: "Delete me", content: "Bye", tags: [] });

    const res = await request(app).delete(`/api/notes/${create.body.id}`);
    expect(res.status).toBe(204);

    const get = await request(app).get(`/api/notes/${create.body.id}`);
    expect(get.status).toBe(404);
  });

  it("returns 404 for non-existent note", async () => {
    const res = await request(app).delete("/api/notes/nope");
    expect(res.status).toBe(404);
  });
});

describe("GET /health", () => {
  it("returns ok status", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

function seedNotes(count: number, tags: string[] = [], prefix = "Note"): void {
  for (let i = 1; i <= count; i++) {
    const ts = new Date(2020, 0, 1).toISOString();
    noteStore.create({
      id: `${prefix}-${i}`,
      title: `${prefix} ${i}`,
      content: "body",
      tags,
      createdAt: ts,
      updatedAt: ts,
    });
  }
}

describe("GET /api/notes pagination", () => {
  it("returns up to 20 notes by default", async () => {
    seedNotes(25);
    const res = await request(app).get("/api/notes");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(20);
  });

  it("returns the requested slice", async () => {
    seedNotes(12);
    const res = await request(app).get("/api/notes?page=2&limit=5");
    expect(res.status).toBe(200);
    expect(res.body.map((n: { id: string }) => n.id)).toEqual([
      "Note-6",
      "Note-7",
      "Note-8",
      "Note-9",
      "Note-10",
    ]);
  });

  it("returns a partial last page", async () => {
    seedNotes(12);
    const res = await request(app).get("/api/notes?page=3&limit=5");
    expect(res.body).toHaveLength(2);
  });

  it("returns [] for a page beyond the end", async () => {
    seedNotes(3);
    const res = await request(app).get("/api/notes?page=5&limit=5");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("applies paging after tag and q filters", async () => {
    seedNotes(6, ["work"], "Work");
    seedNotes(6, ["home"], "Home");
    const tagRes = await request(app).get("/api/notes?tag=work&page=2&limit=4");
    expect(tagRes.body.map((n: { id: string }) => n.id)).toEqual(["Work-5", "Work-6"]);

    const qRes = await request(app).get("/api/notes?q=home&page=1&limit=4");
    expect(qRes.body).toHaveLength(4);
    expect(qRes.body.every((n: { id: string }) => n.id.startsWith("Home"))).toBe(true);
  });

  it.each(["page=0", "page=abc", "page=1.5", "limit=0", "limit=101", "limit=abc"])(
    "returns 400 for %s",
    async (qs) => {
      const res = await request(app).get(`/api/notes?${qs}`);
      expect(res.status).toBe(400);
      expect(res.body.errors).toBeDefined();
    }
  );
});

describe("PUT /api/notes/:id updatedAt", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("updates updatedAt but not createdAt", async () => {
    const created = await request(app)
      .post("/api/notes")
      .send({ title: "Orig", content: "c" });
    const original = created.body;

    await new Promise((r) => setTimeout(r, 15));

    const res = await request(app).put(`/api/notes/${original.id}`).send({ title: "New" });
    expect(res.status).toBe(200);
    expect(res.body.createdAt).toBe(original.createdAt);
    expect(res.body.id).toBe(original.id);
    expect(new Date(res.body.updatedAt).toISOString()).toBe(res.body.updatedAt);
    expect(res.body.updatedAt).not.toBe(original.updatedAt);
    expect(new Date(res.body.updatedAt).getTime()).toBeGreaterThan(
      new Date(original.updatedAt).getTime()
    );
  });
});
