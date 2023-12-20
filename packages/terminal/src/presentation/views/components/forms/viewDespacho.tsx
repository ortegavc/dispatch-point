import {
    graphql,
} from "@msp/shared";
import {useSelector} from "react-redux";
import {Dialog, Transition} from "@headlessui/react";
import React, {Fragment, useEffect, useState} from "react";
import {RiFileList3Line, RiHospitalLine} from "react-icons/ri";

interface ModalViewDespachoProps {
    isOpen: boolean;
    despacho: any;
    cancelar: () => void;
}

export function ViewDespacho({
                                 isOpen,
                                 despacho,
                                 cancelar,
                             }: ModalViewDespachoProps) {
    const [mensajeError, setMensajeError] = useState<String>("");


    //Hook useQuey
    const {useDespachoLazyQuery} = graphql;
    const [getDespachoLazyQuery, {loading}] = useDespachoLazyQuery();
    const [dataDespacho, setDataDespacho] = useState<any>()


    //Hook UseEffect
    useEffect(() => {
        if (despacho?.id) {
            getDespachoLazyQuery(
                {
                    variables: {
                        id: despacho?.id
                    },
                    onCompleted: (c: any) => {
                        setDataDespacho(c.despacho)
                    }
                }
            )
        }
    }, [despacho?.id]);

    const handleCancelClick = () => {
        setMensajeError("");
        cancelar();
    };


    return (
        <>
            <Transition appear show={isOpen} as={Fragment}>
                <Dialog as="div" className="relative z-10" onClose={handleCancelClick}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black bg-opacity-25"/>
                    </Transition.Child>
                    <div className="fixed inset-0 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4 text-center">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 scale-95"
                                enterTo="opacity-100 scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 scale-100"
                                leaveTo="opacity-0 scale-95"
                            >
                                <Dialog.Panel
                                    className="w-full max-w-5xl transform rounded-2xl bg-white p-6 text-left align-middle shadow-l transition-all">
                                    <Dialog.Title as="h3" className="mb-2 text-lg font-medium leading-6 text-gray-900">
                                        Datos de despacho
                                    </Dialog.Title>
                                    {(dataDespacho) ?
                                        <>
                                            <fieldset className="border p-4 w-full rounded-lg mb-2">
                                                <legend
                                                    className="flex gap-3 text-xs font-semibold text-blue-500 border p-2 rounded-md uppercase border-slate-300">
                                                    <RiHospitalLine className="w-4 h-4"/> Cabecera Despacho
                                                </legend>
                                                <div className="grid md:grid-cols-3 gap-1 mb-5 text-sm">
                                                    <div className="grid md:grid-cols-1 gap-1">
                                                        <div><b>N° Despacho:</b> {dataDespacho.numerotransaccion}</div>
                                                        <div><b>Identificación de
                                                            Paciente:</b> {dataDespacho.colaborador?.identificacion}
                                                        </div>
                                                        <div><b>Número de Receta:</b> {dataDespacho.documentorespaldo}
                                                        </div>
                                                        <div><b>Identificación de
                                                            Receptor:</b> {dataDespacho.identificareceptor}</div>
                                                    </div>
                                                    <div className="grid md:grid-cols-1 gap-1">
                                                        <div><b>Tipo de
                                                            Transacción:</b> {dataDespacho.tipotransaccion?.nombre}
                                                        </div>
                                                        <div><b>Nombre Paciente:</b> {dataDespacho.colaborador?.nombre}
                                                        </div>
                                                        <div><b>Punto de
                                                            Despacho:</b> {dataDespacho.turno?.terminal?.nombre}</div>
                                                        <div><b>Nombre Receptor:</b> {dataDespacho.nombrereceptor}</div>
                                                    </div>
                                                    <div className="grid md:grid-cols-1 gap-1">
                                                        <div><b>Fecha Despacho:</b> {dataDespacho.fechaegreso}</div>
                                                        <div><b>Profesional de Salud:</b> {dataDespacho.emisor}
                                                        </div>
                                                        <div><b>Usuario
                                                            Despacho:</b> {dataDespacho.usuariocreacion?.nombre}</div>
                                                        <div><b>Entidad:</b> {dataDespacho.entidadorigen?.nombre}</div>
                                                    </div>
                                                    <div className="grid md:grid-cols-1 gap-1">
                                                        <div><b>Observaciones:</b> {dataDespacho.observacion}</div>
                                                    </div>
                                                </div>
                                            </fieldset>
                                            <fieldset className="border p-4 w-full rounded-lg mb-4">
                                                <legend
                                                    className="flex gap-3 text-xs font-semibold text-blue-500 border p-2 rounded-md uppercase border-slate-300">
                                                    <RiHospitalLine className="w-4 h-4"/> Detalle Despacho
                                                </legend>
                                                <fieldset className="border p-4 w-full rounded-lg mb-4">
                                                    <div
                                                        className="bg-white h-50 w-full overflow-auto z-10">
                                                        <table className="table-auto w-full min-w-max text-center">
                                                            <thead>
                                                            <tr className="rounded-md">
                                                                <th className=" border-gray-100 bg-gray-50 p-2 rounded-l-lg text-xs w-10">&nbsp;</th>
                                                                <th className=" border-gray-100 bg-gray-50 p-2 text-xs w-40">Nombre</th>
                                                                <th className=" border-gray-100 bg-gray-50 p-2 text-xs w-20">Lote</th>
                                                                <th className=" border-gray-100 bg-gray-50 p-2 text-xs w-20">Cantidad
                                                                    Solicitada
                                                                </th>
                                                                <th className=" border-gray-100 bg-gray-50 p-2 text-xs w-20">Cantidad
                                                                    Despachada
                                                                </th>
                                                                <th className=" border-gray-100 bg-gray-50 p-2 text-xs w-20">Costo
                                                                </th>
                                                                <th className=" border-gray-150 bg-gray-50 p-2 text-xs w-20">Total
                                                                </th>
                                                            </tr>
                                                            </thead>
                                                            <tbody>
                                                            {dataDespacho?.egresodetalle?.map(
                                                                (detalle: any, key: any) => {
                                                                    return (
                                                                        <tr key={key}>
                                                                            <td className="border-b border-gray-100 p-2 font-normal text-xs text-gray-800 ">{(key + 1)}</td>
                                                                            <td className="border-b border-gray-100 p-2 font-normal text-xs text-gray-800">{detalle?.producto?.nombre}</td>
                                                                            <td className="border-b border-gray-100 p-2 font-normal text-xs text-gray-800 text-center">{detalle?.lote?.numerolote}</td>
                                                                            <td className="border-b border-gray-100 p-2 font-normal text-xs text-gray-800 text-center">{detalle?.cantidadrequerida}</td>
                                                                            <td className="border-b border-gray-100 p-2 font-normal text-xs text-gray-800 text-center">{detalle.cantidaddespachada}</td>
                                                                            <td className="border-b border-gray-100 p-2 font-normal text-xs text-gray-800 text-center">{detalle.costo.toFixed(2)}</td>
                                                                            <td className="border-b border-gray-100 p-2 font-normal text-xs text-gray-800 text-center">{(detalle.cantidaddespachada * detalle.costo).toFixed(2)}</td>
                                                                        </tr>
                                                                    )
                                                                }
                                                            )}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </fieldset>
                                            </fieldset>
                                        </>
                                        : null}
                                    <div className="mt-4 flex justify-end text-center text-sm font-medium gap-2">
                                        <button
                                            type="button"
                                            className="rounded px-3 py-2 bg-red-500 text-white hover:bg-red-600"
                                            onClick={handleCancelClick}>
                                            Cerrar
                                        </button>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </>
    )
}
