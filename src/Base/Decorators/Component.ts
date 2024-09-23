import "reflect-metadata";
import { ComponentMetadata } from "../Interfaces/ComponentMetadata";
import { BaseComponent, ComponentInteraction } from "../Classes/BaseComponent";

type ComponentClass = new () => BaseComponent<ComponentInteraction>;

function Component(options: ComponentMetadata) {
  return function (constructor: Function) {
    Reflect.defineMetadata("component_data", options, constructor);
  };
}

function getComponentData(
  instance: ComponentClass,
): ComponentMetadata | undefined {
  return Reflect.getMetadata("component_data", instance);
}

export { Component, getComponentData, ComponentClass };
