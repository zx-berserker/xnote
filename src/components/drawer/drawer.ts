import type { Tip } from "@/lib/util.data.tip";
import type { TypeString } from "@/lib/util.lib";

type callback = (param:string) => void;

export interface IDrawerPropos {
  drawerName: string,
  confirmAccept:() => void,
  confirmClick:(fn:callback) => boolean,
  positon?:TypeString<'left' | 'right' | 'top' | 'bottom' | 'full'>,
  class?:string,
}


export interface ITipDrawerPropos {
  drawerName: string,
}
