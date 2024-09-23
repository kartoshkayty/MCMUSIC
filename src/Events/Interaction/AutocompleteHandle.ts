import { Events, Interaction } from "discord.js";
import { BaseEvent } from "../../Base/Classes/BaseEvent";
import { Event } from "../../Base/Decorators/Event";
import { red } from "colors";

@Event({
  name: Events.InteractionCreate,
  once: false,
})
class AutocompleteHandle extends BaseEvent {
  public override async execute(interaction: Interaction): Promise<void> {
    if (!interaction.isAutocomplete()) return;

    const {
      client: { commands },
      commandName,
    } = interaction;
    const Command = commands.get(commandName);

    if (!Command) return;

    try {
      const commandInstance = new Command();

      await commandInstance.autocomplete(interaction);
    } catch (error) {
      console.log(
        `${red("[ОШИБКА]")} Не удалось обработать autocomplete!\n${error}`,
      );
    }
  }
}

export default AutocompleteHandle;
