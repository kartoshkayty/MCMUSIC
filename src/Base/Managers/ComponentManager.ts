import { Collection } from "discord.js";
import { ComponentClass, getComponentData } from "../Decorators/Component";
import path from "path";
import { loadTree } from "../Helpers/ManagerUtils";
import { BaseComponent } from "../Classes/BaseComponent";
import { green, magenta, red } from "colors";

class ComponentManager {
  private components: Collection<string, ComponentClass> = new Collection();
  private loaded: string[] = [];

  public get(name: string) {
    return this.components.get(name);
  }

  public async load() {
    const componentPath = path.join(__dirname, "..", "..", "Components");
    const filePaths = await loadTree(componentPath);

    for (const filePath of filePaths) {
      const Component = (await import(filePath)).default;

      try {
        const componentInstance = new Component();
        const componentData = getComponentData(Component);

        if (!(componentInstance instanceof BaseComponent) || !componentData) {
          throw new Error();
        }

        this.components.set(componentData.customId, Component);

        this.loaded.push(green(componentData.customId));
      } catch (e) {
        const componentName = path.parse(filePath).name;

        this.loaded.push(red(componentName));
      }
    }

    console.log(
      `${magenta("[КОМПОНЕНТЫ]")} Успешно загружены компоненты (${green(
        this.components.size.toString(),
      )}): [${this.loaded.join(", ")}]`,
    );
  }
}

export { ComponentManager };
