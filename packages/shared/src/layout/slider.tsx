import React, { Fragment, useEffect } from "react";
import { useSidebar } from "./SidebarContext";
import { Link } from "react-router-dom";
import * as configDev from "@config/config.local";
import * as configProd from "@config/config.prod";
import { useKeycloak } from "@react-keycloak/web";

function Sidebar() {
    const { expanded } = useSidebar();
    const isDevelopment = process.env.NODE_ENV === "development";
    const config = isDevelopment ? configDev : configProd;
    const { keycloak } = useKeycloak();

    const sidebarWidth = expanded ? 400 : 20;
    const sidebayOpacity = expanded ? 100 : 0;

    const navigation = [
        { name: "Inicio", to: "/terminal", icon: "fa-solid fa-house", current: true },
        { name: "Despachar", to: "/terminal/usuario", icon: "fa-solid fa-cart-plus", current: false },
        { name: "Despachos", to: "/terminal/despachos", icon: "fa-solid fa-dolly", current: false },
    ];

    return (
        <div
            id="sidebar"
            className={`w-${sidebarWidth} h-screen fixed rounded-none border-none transition-all duration-200 ease-in-out overflow-hidden`}
        >
            <div className="px-2 ">
                {navigation.map((item, i) => (
                    <Fragment key={i}>
                        {
                            <li className="relative px-3 py-3 flex items-center space-x-4 justify-start text-gray-800 rounded-lg group gap-3">
                                <Link to={item.to}>
                                    <i className={item.icon}></i>
                                    <span
                                        className={`font-normal text-sm px-3 transition-all duration-200 opacity-${sidebayOpacity}`}
                                    >
                                        {item.name}
                                    </span>
                                </Link>
                            </li>
                        }
                    </Fragment>
                ))}
            </div>
        </div>
    );
}

export default Sidebar;
