import {
  AnySelectMenuInteraction,
  ButtonInteraction,
  ModalSubmitInteraction,
} from "discord.js";

type ComponentInteraction =
  | ButtonInteraction
  | ModalSubmitInteraction
  | AnySelectMenuInteraction;

abstract class BaseComponent<InteractionType extends ComponentInteraction> {
  public abstract execute(interaction: InteractionType): Promise<void>;
}

export { BaseComponent, ComponentInteraction };
