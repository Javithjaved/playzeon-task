import { Icon } from "@iconify/react";
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const SideBar: React.FC = () => {
    const routerLocation = useLocation(); 
    const [activeLink, setActiveLink] = useState(routerLocation.pathname); 

    const handleSetActiveLink = (path: string) => {
        setActiveLink(path);
    }   
    return (
        <>
            <div className="list-group">
                    <Link to={"/center"} className="text-decoration-none d-flex">
                        <p className={`${activeLink === "/center" ? "text-danger rounded-3 bg-light mt-1 mb-0" : "text-decoration-none list-group-item-action home p-3 mb-0 mt-1 mb-0"} list-group-item-action p-3`} onClick={() => handleSetActiveLink("/center")}>
                            <Icon className="fs-3 mx-2" icon="ic:round-home" />
                            <span>Home</span>
                            <span className="float-end">&#10095;</span>
                        </p>
                    </Link>
                {routerLocation.pathname !== "/center" && (
                <Link to={"/reservation"} className="text-decoration-none d-flex">
                    <p className={`${activeLink === "/reservation" ? "text-danger rounded-3 bg-light mt-1 mb-0" : "text-decoration-none list-group-item-action home p-3 mb-0 mt-1 mb-0"} list-group-item-action p-3`} onClick={() => handleSetActiveLink("/reservation")}>
                        <Icon icon="line-md:check-list-3-twotone" className="fs-3 mx-2" />
                        <span>Reservation</span>
                        <span className="unicode float-end">&#10095;</span>
                    </p>
                </Link>
                )
                }
            </div>
        </>
    )
}

export default SideBar;
