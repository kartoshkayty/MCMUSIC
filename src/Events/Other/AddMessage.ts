import { EmbedBuilder, Events, Guild } from "discord.js";
import { BaseEvent } from "../../Base/Classes/BaseEvent";
import { Event } from "../../Base/Decorators/Event";

@Event({
  name: Events.GuildCreate,
  once: false,
})
class AddMessage extends BaseEvent {
  public override async execute(guild: Guild): Promise<void> {
    const member = await guild.fetchOwner().catch(() => undefined);

    if (!member) return;

    const embed = new EmbedBuilder()
      .setDescription(
        "### <:MCM_logo:1287054343610302555> ПРИВЕТСТВУЮ!\n```ansi\nЯ — [2;36mкрутейший[0m музыкальный бот разработанный командой [2;36mMINECRAFT СНГ[0m.```\n- </help:1287742883402879050>\n> Вызывает **это сообщение**.\n\n- </play:1287682369410830397>\n> Запускает проигрывание трека или добавляет его в очередь.",
      )
      .setFields(
        {
          name: "⠀",
          value:
            "<:MCM_green:1287059224777588869><:MCM_nihua:1287060730230734909><:MCM_green:1287059224777588869>\n<:MCM_white:1287059228883685387><:MCM_chutchut_green:1287059233036042251>",
          inline: true,
        },
        {
          name: "⠀",
          value:
            "<:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909><:MCM_support:1287063672660824175> **Сервер поддержки**<:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909>\n<:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909>[**ПРИСОЕДИНИТЬСЯ**](https://discord.gg/minecis)<:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909>",
          inline: true,
        },
        {
          name: "⠀",
          value:
            "<:MCM_chutchut_green:1287059233036042251><:MCM_ziga:1287060783880208476><:MCM_nihua:1287060730230734909><:MCM_nihua:1287060730230734909>\n<:MCM_nihua:1287060730230734909><:MCM_green:1287059224777588869><:MCM_white:1287059228883685387>",
          inline: true,
        },
      )
      .setImage(
        "https://cdn.discordapp.com/attachments/1215307354028113920/1287057382043811900/Frame_1613.png",
      )
      .setColor("#20da6a");

    await member.send({ embeds: [embed] }).catch(() => undefined);
  }
}

export default AddMessage;
