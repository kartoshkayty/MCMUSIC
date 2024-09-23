import { Collection } from "discord.js";
import { BaseCommand } from "../Classes/BaseCommand";
import path from "node:path";
import { loadTree } from "../Helpers/ManagerUtils";
import {
  SlashCommandClass,
  getSlashCommandData,
} from "../Decorators/SlashCommand";
import { cyan, green, red } from "colors";

class CommandManager {
  private commands: Collection<string, SlashCommandClass> = new Collection();
  private loaded: string[] = [];

  public get(name: string) {
    return this.commands.get(name);
  }

  public all() {
    return this.commands;
  }

  public async load() {
    const commandPath = path.join(__dirname, "..", "..", "Commands");
    const filePaths = await loadTree(commandPath);

    for (const filePath of filePaths) {
      const SlashCommand = (await import(filePath)).default;

      try {
        const commandInstance = new SlashCommand();
        const commandData = getSlashCommandData(SlashCommand);

        if (!(commandInstance instanceof BaseCommand) || !commandData) {
          throw new Error();
        }

        this.commands.set(commandData.cmd.name, SlashCommand);

        this.loaded.push(green(commandData.cmd.name));
      } catch (e) {
        const commandName = path.parse(filePath).name;

        this.loaded.push(red(commandName));
      }
    }

    console.log(
      `${cyan("[КОМАНДЫ]")} Успешно загружены команды (${green(
        this.commands.size.toString()
      )}): [${this.loaded.join(", ")}]`
    );
  }
}

export { CommandManager };
