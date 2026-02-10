export interface IMenu {
  name: string,
  url?: string,
  to?: string,
  icon: string,
  subMenu? : IMenu[],
  class?: string,
}

export const menus = [
    {
        name: "Home",
        to: "/home",
        icon: "pi pi-fw pi-home",
    },
    {
        name: "TradingView",
        to: "/trading-view",
        icon: "pi pi-fw pi-chart-pie",
    },
    {
        name: "Tips",
        to: "/tips",
        icon: "pi pi-fw pi-eye",
    },
    {
        name: "Notes",
        to: "/notes",
        icon: "pi pi-fw pi-clipboard",
    },
    {
        name: "Todo",
        to: "/todo",
        icon: "pi pi-fw pi-calendar-clock",
    },
    {
        name: "AI",
        icon: "pi pi-fw pi-sparkles",
        subMenu: [
            {
                name: "AIFastNews",
                to: "/ai/fastnews",
                icon: "fa-light fa-newspaper",
            },
            {
                name: "AIQwen",
                to: "/ai/qwen",
                icon: "fa-brands fa-openai",
            },
            {
                name: "AIDeepseek",
                to: "/ai/deepseek",
                icon: "fa-brands fa-openai",
            },
        ]

    },
    {
        name: "Setting",
        to: "/setting",
        icon: "pi pi-fw pi-cog",
    },

]
