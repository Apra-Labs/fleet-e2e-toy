import app from "./app";
import { handleCliArgs } from "./cli";

if (handleCliArgs(process.argv.slice(2), (s) => process.stdout.write(s))) {
  process.exit(0);
}

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`NoteAPI running on http://localhost:${PORT}`);
});
