import { EmbedBuilder } from "discord.js";

class ErrorEmbed extends EmbedBuilder {
  constructor() {
    super();

    this.setColor("#FF1C30");
    this.setImage(
      "https://cdn.discordapp.com/attachments/1245003099194785862/1287665891173208106/Frame_1622.png",
    );
  }
}

class SuccessEmbed extends EmbedBuilder {
  constructor() {
    super();

    this.setColor("#20DA6A");
    this.setImage(
      "https://cdn.discordapp.com/attachments/1245003099194785862/1287665876547534920/Frame_1621.png",
    );
  }
}

export { ErrorEmbed, SuccessEmbed };
