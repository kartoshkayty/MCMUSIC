import {
  AutocompleteInteraction,
  ChatInputCommandInteraction,
} from "discord.js";

abstract class BaseCommand {
  public abstract execute(
    interaction: ChatInputCommandInteraction,
  ): Promise<void>;

  public abstract autocomplete(
    interaction: AutocompleteInteraction,
  ): Promise<void>;
}

export { BaseCommand };
