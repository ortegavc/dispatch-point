import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { ConfirmDialog, graphql, useEventDispatcher } from "@msp/shared";
import { addTerminal, resetTerminal } from "@presentation/actions";
import { RootState } from "@presentation/stores";
import { useNavigate } from "react-router-dom";

export const TurnoCloseButton = () => {
    const terminal: any = useSelector<RootState>((state) => state.terminal);
    const navigate = useNavigate();
    const eventDispatcher = useEventDispatcher();
    const dispatch = useDispatch();
    const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false); 
    const { useTerminalUsuarioListLazyQuery, useTurnoOpenMutation, useTurnoCloseMutation } = graphql;
    //CERRAR TURNO
    const [cerrarTurno] = useTurnoCloseMutation({
        onCompleted: (data: any) => {
            dispatch(resetTerminal());
            eventDispatcher.dispatch("infoUserClicked", {
                type: "infoUserClicked",
                nombre: "",
                bodega: " ",
                nombreTerminal: "Terminal cerrada",
                numeroturno: "",
            });
            //Retorna al panel principal
            navigate("/terminal");
        },
        onError: (error: any) => {
            console.log("MonError", error);
        },
    });

    const handleTurnoClose = () => {
        if (terminal.turno.id) {
            setConfirmDialogOpen(true);    
        }
    };

    const handleDialogResponse = (response: boolean) => {
        if(response) {
            cerrarTurno({
                variables: {
                    dataInput: {
                        id: terminal.turno.id,
                        observacioncierre: "Cerrado desde el módulo de despacho",
                    },
                },
            });
        }
        setConfirmDialogOpen(false);
    }

    return (
        <>
            <ConfirmDialog isOpen={confirmDialogOpen} title={`Cerrar turno`} paragraph={`¿Está seguro que desea cerrar el turno?`} setResponse={handleDialogResponse}/>
            <button
                className="bg-red-500 text-white rounded-md mr-8 p-2 hover:bg-red-600 focus:outline-none top-left"
                onClick={handleTurnoClose}
            >
                Cerrar Turno
            </button>
        </>        
    );
};
