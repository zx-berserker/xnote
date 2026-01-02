export interface IMenu {
  name: string,
  id: string,
  url: string,
  icon: string,
}

export const menus = [
    {
        name: "Home",
        id: "1",
        url: "/home",
        icon: "pi pi-fw pi-home",
    },
    {
        name: "TradingView",
        id: "2",
        url: "/trading-view",
        icon: "pi pi-fw pi-chart-pie",
    },
    {
        name: "Tips",
        id: "4",
        url: "/tips",
        icon: "pi pi-fw pi-eye",
    },
    {
        name: "Notes",
        id: "3",
        url: "/notes",
        icon: "pi pi-fw pi-clipboard",
    },
    {
        name: "Todo",
        id: "5",
        url: "/todo",
        icon: "pi pi-fw pi-calendar-clock",
    },
    {
        name: "Setting",
        id: "6",
        url: "/setting",
        icon: "pi pi-fw pi-cog",
    },

]
