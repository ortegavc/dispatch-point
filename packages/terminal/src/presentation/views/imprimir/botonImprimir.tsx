import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { useSelector } from "react-redux";
import { RecetaTicket } from "@application/useCases/";
import { RootState } from "@presentation/stores";
import { IDespacho, IProducto } from "@domain/models";
import { Loader } from "@msp/shared";

interface TerminalDespachoMSP {
    tipoImpresion: string;
    anchoPapelPersonalizado: number;
}

export const BotonImprimir = forwardRef(
    (props: { entidad: any; headerDespacho: IDespacho; recetaProductos: IProducto[]; reiniciarForm: any }, ref) => {
        const { entidad, headerDespacho, recetaProductos, reiniciarForm } = props;

        const [config, setConfig] = useState<TerminalDespachoMSP>({
            tipoImpresion: "A4",
            anchoPapelPersonalizado: 210,
        });

        const componentRef = useRef<any>(null);

        const onBeforeGetContentResolve = useRef<((value: boolean | PromiseLike<boolean>) => void) | null>(null);

        const [loading, setLoading] = useState<boolean>(false);

        const terminal = useSelector((state: RootState) => state.terminal);

        const [cssBoton, setCssBoton] = useState<string>("hidden");

        const [text, setText] = useState<string>("Imprimir");

        useEffect(() => {
            // Recupera la configuración de IndexedDB al cargar la página
            const getStoredConfig = async () => {
                if (terminal.tipoimpresion.anchoImpresion <= 0) {
                    setConfig({
                        tipoImpresion: terminal.tipoimpresion.nombre,
                        anchoPapelPersonalizado: 210,
                    });
                } else {
                    setConfig({
                        tipoImpresion: terminal.tipoimpresion.nombre,
                        anchoPapelPersonalizado: terminal.tipoimpresion.anchoImpresion,
                    });
                }
            };

            getStoredConfig();
        }, []);

        //PAGE_SIZE

        const handleAfterPrint = useCallback(() => {
            if (terminal.id > 0) {
                setCssBoton("bg-blue-500 text-white rounded-md p-2 hover:bg-red-600 focus:outline-none");
            }

            console.log("handleAfterPrint");

            reiniciarForm();
        }, []);

        const handleBeforePrint = useCallback(() => {
            console.log("`onBeforePrint` called"); // tslint:disable-line no-console
        }, []);

        const handleOnBeforeGetContent = useCallback(() => {
            console.log("`onBeforeGetContent` called"); // tslint:disable-line no-console

            setLoading(true);
            setText("Loading...");

            return new Promise<boolean>((resolve) => {
                onBeforeGetContentResolve.current = resolve;

                setTimeout(() => {
                    setLoading(false);
                    setText("Imprimiendo receta...");
                    resolve(true);
                }, 2000);
            });
        }, [setLoading, setText]);

        const reactToPrintContent = useCallback(() => {
            return componentRef.current;
        }, [componentRef]);

        const handlePrint = useReactToPrint({
            content: reactToPrintContent,
            documentTitle: "Receta",
            onBeforeGetContent: handleOnBeforeGetContent,
            onBeforePrint: handleBeforePrint,
            onAfterPrint: handleAfterPrint,
            removeAfterPrint: true,
        });

        useImperativeHandle(ref, () => ({
            handlePrint,
        }));

        useEffect(() => {
            if (text === "Imprimiendo receta..." && onBeforeGetContentResolve.current) {
                onBeforeGetContentResolve.current(true);
            }
        }, [onBeforeGetContentResolve, text]);

        return (
            <div>
                {loading && (
                    <Loader label={`Imprimiendo receta en formato  ${config.tipoImpresion ? config.tipoImpresion : "A4"}`} />
                )}
                <div className="hidden">
                    <RecetaTicket
                        ref={componentRef}
                        text={text}
                        receta={headerDespacho}
                        terminal={{ ...terminal, ...{ entidad } }}
                        recetaProductos={recetaProductos}
                        PAGE_SIZE={config.anchoPapelPersonalizado}
                    />
                </div>
            </div>
        );
    }
);
