import React from 'react';
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 w-full bg-gray-800 text-white p-4 text-center z-10">
      <div className="flex flex-row justify-between items-center">
        <h1 className="font-normal text-sm">
          &copy; 2023 Gobierno de la República del Ecuador
        </h1>
        <ul className="flex flex-wrap items-center gap-y-2 gap-x-8">
          <li>
            <Link
              to="#"
              className="text-sm font-normal transition-colors hover:text-blue-500 focus:text-blue-500"
            >
              Soporte Técnico
            </Link>
          </li>
          <li>
            <Link
              to="#"
              className="text-sm font-normal transition-colors hover:text-blue-500 focus:text-blue-500"
            >
              Política de Privacidad
            </Link>
          </li>
          <li>
            <Link
              to="#"
              className="text-sm font-normal transition-colors hover:text-blue-500 focus:text-blue-500"
            >
              Licenciamiento
            </Link>
          </li>
          <li>
            <Link
              to="#"
              className="text-sm font-normal transition-colors hover:text-blue-500 focus:text-blue-500"
            >
              Contacto
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
