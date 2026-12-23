/** Turns a GIF into a loop file. Run: bun pack.ts <gif> <loop> */
import { readGif } from "@/embed/gif/gifFile";
import { packLoop } from "@/embed/gif/loopFile";

const [from, to] = process.argv.slice(2);
await Bun.write(to!, packLoop(readGif(await Bun.file(from!).bytes())));
