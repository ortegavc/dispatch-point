import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { graphql, Spinner, useEventDispatcher } from "@msp/shared";
import { TerminalEstado } from "@presentation/views/components";
import { addTerminal } from "@presentation/actions";
import { useDispatch } from "react-redux";
/**
 * Obtiene las terminales del usuario logeado y por entidad
 * @returns Terminales
 */
export function Dashboard() {
    const [apiTerminal, setApiTerminal] = useState<any>();
    const dispatch = useDispatch();
    const { useTerminalUsuarioListLazyQuery, useTurnoOpenMutation, useTurnoCloseMutation } = graphql;
    const eventDispatcher = useEventDispatcher();
    const navigate = useNavigate();
    const [ingresandoPDD, setIngresandoPDD] = useState<boolean>(false);

    const [listarConsolas, { data, loading, error }] = useTerminalUsuarioListLazyQuery();
    /**
     * CREAR TURNO
     */
    const [createTurno] = useTurnoOpenMutation({
        onCompleted: (data: any) => {
            const { turnoOpen } = data;

            dispatch(
                addTerminal({
                    entidad: {
                        id: apiTerminal.entidad.id,
                        nombre: apiTerminal.entidad.nombre,
                        unicodigo: apiTerminal.entidad.id,
                        direccion: apiTerminal.entidad.direccion,
                    },
                    bodega: {
                        id: apiTerminal.bodega.id,
                        codigo: apiTerminal.bodega.codigo,
                        nombre: apiTerminal.bodega.nombre,
                    },
                    turno: {
                        id: turnoOpen.id,
                        numeroturno: turnoOpen.numeroturno,
                        numerodispensacion: turnoOpen.numerodispensacion,
                        estado: turnoOpen.estado,
                        fechainicio: turnoOpen.fechainicio,
                        usuario: sessionStorage.getItem("usuarioNombre_terminal"),
                        idUsuario: sessionStorage.getItem("usuarioId_terminal"),
                        rolUsuario: sessionStorage.getItem("rol_seleccionado"),
                    },
                    tipoimpresion: {
                        nombre: apiTerminal?.cttipoimpresion?.nombre,
                        anchoImpresion: apiTerminal?.anchoimpresion
                    },
                    id: apiTerminal.id,
                    nombre: apiTerminal.nombre,
                    recetaElectronica: apiTerminal.recetaelectronica ? true : false,
                })
            );

            eventDispatcher.dispatch("infoUserClicked", {
                type: "infoUserClicked",
                nombre: sessionStorage.getItem("usuarioNombre_terminal") + " / ",
                bodega: apiTerminal.bodega.nombre + " / ",
                nombreTerminal: apiTerminal.nombre + " / ",
                numeroturno: " No. turno: " + turnoOpen.numeroturno,
            });
            //Enviar a despachar en la terminal seleccionada
            navigate("/terminal/usuario");
            setIngresandoPDD(false);
        },
        onError: (error: any) => {
            setIngresandoPDD(false);
            console.log("MonError", error);
        },
    });

    const [state, setState] = useState({
        usuario: sessionStorage.getItem("usuarioNombre_terminal"),
        perfil: sessionStorage.getItem("perfilNombre_terminal"),
        consolas: [],
    });

    const terminal = {
        heading: {
            title: "TERMINAL DE DESPACHO DE MEDICAMENTOS",
            subtitle: "Ministerio de Salud Pública del Eecuador",
            description: "Por favor , antes de continuar revise la siguiente información",
        },
    };

    useEffect(
        function () {
            if (sessionStorage.getItem("usuarioNombre_terminal")) {
                setState((prevState) => ({
                    ...prevState,
                    usuario: sessionStorage.getItem("usuarioNombre_terminal"),
                    perfil: sessionStorage.getItem("perfilNombre_terminal"),
                }));
            }

            listarConsolas({
                variables: {
                    usuario_id: sessionStorage.getItem("usuarioId_terminal") + "",
                },
                onCompleted: (data: any) => {
                    setState((prevState) => ({
                        ...prevState,
                        consolas: data.terminalUsuarioList,
                    }));
                },
            });
        },
        [sessionStorage.getItem("usuarioNombre_terminal")]
    );

    const handleIngresarClick = (terminal: any) => {
        setIngresandoPDD(true);
        //Guardamos en una variable los datos de la terminal seleccionada
        setApiTerminal(terminal);
        createTurno({
            variables: {
                dataInput: {
                    terminal_id: terminal.id,
                },
            },
        });
    };

    return (
        <>
            {state.consolas.length ? (
                <div className={`grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-8 py-8`}>
                    {state.consolas?.map((row: any) => {
                        const { terminal } = row;

                        return (
                            <div className="bg-light-blue-200 rounded-lg border border-light-blue-300 shadow-md">
                                <div className="bg-blue-200 text-center">
                                    {/* <h2 className="text-2xl font-semibold text-uppercase mb-4">{terminal.entidad.nombre}</h2> */}
                                    <h2 className="text-2xl font-semibold text-uppercase">{terminal.nombre}</h2>
                                </div>

                                <h6 className="text-sm text-center font-semibold my-2">{terminal.bodega.nombre}</h6>

                                <div className="terminal-info">
                                    <div className="chart-container position-relative px-4" style={{ width: "200px" }}>
                                        <TerminalEstado name="En Uso:" status={terminal.enuso} />
                                        <TerminalEstado name="Receta Electrónica:" status={terminal.recetaelectronica} />
                                    </div>
                                </div>
                                {ingresandoPDD && apiTerminal.id === terminal.id ? (
                                    <div className="flex justify-center">
                                        <div className="relative">
                                            <Spinner />
                                        </div>
                                        <div className="px-8 py-1">Ingresando...</div>
                                    </div>
                                ) : (
                                    <div className="flex justify-center py-4">
                                        <button
                                            className="rounded px-3 py-2 text-center font-medium leading-5 bg-blue-500 text-white hover:bg-blue-600"
                                            onClick={() => handleIngresarClick(terminal)}
                                            disabled={ingresandoPDD}
                                        >
                                            Ingresar
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="w-full text-center text-2xl font-semibold text-red-500">
                    Su cuenta de usuario no tiene puntos de despacho vinculados
                </div>
            )}
        </>
    );
}
