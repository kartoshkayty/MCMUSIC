import {
  Events,
  REST,
  RESTPostAPIChatInputApplicationCommandsJSONBody,
  Routes,
} from "discord.js";
import { BaseEvent } from "../../Base/Classes/BaseEvent";
import { Event } from "../../Base/Decorators/Event";
import { Client } from "../../Base/Client";
import { getSlashCommandData } from "../../Base/Decorators/SlashCommand";
import { token, slashCommands } from "../../Configs/Config.json";
import { green, red } from "colors";

@Event({
  name: Events.ClientReady,
  once: true,
})
class Register extends BaseEvent {
  public override async execute(ready: Client): Promise<void> {
    const commands = ready.commands
      .all()
      .map((command) => getSlashCommandData(command)?.cmd.toJSON())
      .filter(
        (command): command is RESTPostAPIChatInputApplicationCommandsJSONBody =>
          command !== undefined,
      );

    const rest = new REST({ version: "10" }).setToken(token);

    const route = slashCommands.production
      ? Routes.applicationCommands(slashCommands.clientId)
      : Routes.applicationGuildCommands(
          slashCommands.clientId,
          slashCommands.guildId,
        );

    try {
      const data = (await rest.put(route, {
        body: commands,
      })) as any[];

      console.log(
        `${green("[УСПЕШНО]")} Зарегистрировано ${green(
          data.length.toString(),
        )} слеш-команд!`,
      );
    } catch (error) {
      console.log(
        `${red(
          "[ОШИБКА]",
        )} Не удалось зарегистрировать слеш-команды!\n${error}`,
      );
    }
  }
}

export default Register;
