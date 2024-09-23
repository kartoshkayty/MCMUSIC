import { CookieOptions } from "../../Interfaces/Other/CookieOptions";

class Cookie implements CookieOptions {
  public name: string;
  public value: string;

  constructor({ name, value }: CookieOptions) {
    this.name = name;
    this.value = value;
  }
}

export { Cookie };
