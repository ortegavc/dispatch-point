import React, { ReactNode, useState } from "react";
import { useSidebar } from "./SidebarContext";
interface IlayoutProps {
    children: ReactNode;
}

const Content = ({ children }: IlayoutProps) => {
    const { expanded } = useSidebar();
    const margin = expanded ? "ml-48" : "ml-16";
    const width = expanded ? "w-10/12" : "w-11/12";
    const [minHeight, setMinHeight] = useState('min-h-screen');

    return (
        <div className={`flex min-h-screen flex-col mb-80`}>
            <div className={`${margin}  h-screen  ${width} transition-all duration-200 ease-in-out`}>{children}</div>
        </div>
    );
};

export const CenterMain = ({ children }: IlayoutProps) => {
    return (
        <div className={`relative flex min-h-screen flex-col justify-center overflow-auto  mt-20`}>{children}</div>
    );
};

export default Content;
