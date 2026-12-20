import app from "./app";

const VERSION = "1.0.0";
const PORT = process.env.PORT ?? 3000;

const argv = process.argv.slice(2);
if (argv.includes("--version") || argv.includes("-v")) {
  console.log(`fleet-e2e-toy v${VERSION}`);
  process.exit(0);
}

app.listen(PORT, () => {
  console.log(`NoteAPI running on http://localhost:${PORT}`);
});
