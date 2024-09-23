import fs from "node:fs/promises";
import path from "node:path";

async function loadTree(directory: string): Promise<string[]> {
  const filePaths: string[] = [];
  const folders = (await fs.readdir(directory, { withFileTypes: true })).filter(
    (object) => object.isDirectory()
  );

  for (const folder of folders) {
    const folderPath = path.join(directory, folder.name);
    const folderFiles = (
      await fs.readdir(folderPath, { withFileTypes: true })
    ).filter((object) => object.isFile());

    for (const file of folderFiles) {
      const filePath = path.join(folderPath, file.name);

      filePaths.push(filePath);
    }
  }

  return filePaths;
}

export { loadTree };
