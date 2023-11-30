import React, { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { StockProductoBodegaList } from "./stockProductoBodegaList";
import { IProducto, IStockProductoBodegaItem } from "@domain/models";
import { graphql } from "@msp/shared";
import { useSelector } from "react-redux";
import { RootState } from "@presentation/stores";

interface ModalDistribucionLoteProps {
    isOpen: boolean;
    isRecetaElectronica: boolean;
    cancelar: () => void;
    finalizar: (e: boolean) => void;
    producto: IProducto | null;
    setProducto: (e: IProducto) => void;
}

export function ModalDistribucionLote({
    isOpen,
    isRecetaElectronica,
    cancelar,
    finalizar,
    producto,
    setProducto,
}: ModalDistribucionLoteProps) {
    const { useStockProductoBodegaListLazyQuery } = graphql;
    const [getStockProductoBodegaListLazyQuery] = useStockProductoBodegaListLazyQuery();
    const [productoModal, setProductoModal] = useState<IProducto | any>(null);
    const [productUpdReq, setProductUpdReq] = useState<boolean>(false);
    const [mensajeError, setMensajeError] = useState<String>("");
    const terminal: any = useSelector<RootState>((state) => state.terminal);

    const handleAcceptClick = () => {
        if (cantdisttotal() > 0) {
            setMensajeError("");
            if (JSON.stringify(producto) === JSON.stringify(productoModal)) {
                setProductoModal(null);
                finalizar(false);
            } else {
                setProducto(productoModal);
                setProductUpdReq(true);
            }
        } else {
            setMensajeError("Cantidad a despachar debe ser mayor a cero y menor o igual a cantidad prescrita");
        }
    };

    const handleCancelClick = () => {
        setMensajeError("");
        setProductoModal(null);
        cancelar();
    };

    const getLotesProducto = () => {
        console.log("ModalDistribucionLote: getLotesProducto");
        if (productoModal && !productoModal.lotes.length) {
            console.log("ModalDistribucionLote: getStockProductoBodegaListLazyQuery");
            getStockProductoBodegaListLazyQuery({
                variables: {
                    bodega_id: terminal.bodega.id,
                    cantidad: productoModal.cantidadrequerida,
                    entidad_id: terminal.entidad.id,
                    producto_id: productoModal.id,
                    caducado: false,
                },
                fetchPolicy: "cache-and-network",
                onCompleted: ({ stockProductoBodegaList }: any) => {
                    if (stockProductoBodegaList.length) {
                        setProductoModal({ ...productoModal, ...{ lotes: stockProductoBodegaList } });
                    } else {
                        setMensajeError("No se encontraron lotes ingresados para el producto.");
                    }
                },
                onError: (e: any) => {
                    console.error(e);
                },
            });
        }
    };

    const cantdisttotal = () => {
        return productoModal?.lotes?.reduce(
            (accumulator: number, currentObject: IStockProductoBodegaItem) => accumulator + currentObject.CANTIDADDISTRIBUIDA,
            0
        );
    };

    const handleChangeCantidadRequerida = (e: React.ChangeEvent<HTMLInputElement>) => {
        setProductoModal({ ...productoModal, cantidadrequerida: parseInt(e.target.value) });
    };

    useEffect(() => {
        if (!productoModal) {
            console.log("ModalDistribucionLote: definir productoModal");
            setProductoModal(producto);
        }

        if (productUpdReq) {
            console.log("ModalDistribucionLote: producto actualizado en componente padre");
            setProductUpdReq(false);
            setProductoModal(null);
            finalizar(false);
        }
    }, [producto]);

    useEffect(() => {
        console.log("ModalDistribucionLote: useEffect [productoModal]", productoModal);
        if (productoModal && productoModal.lotes.length) {
            console.log("ModalDistribucionLote: cantidad distribuida total", cantdisttotal());
            if (productoModal.cantidaddespachada !== cantdisttotal()) {
                setProductoModal({ ...productoModal, cantidaddespachada: cantdisttotal() });
            }
        }

        if (productoModal && !!productoModal.cantidadrequerida) {
            getLotesProducto();
        }
    }, [productoModal]);

    return (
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
                    <div className="fixed inset-0 bg-black bg-opacity-25" />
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
                            <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">
                                    Distribución Producto Lote
                                </Dialog.Title>
                                <div className="col-span-full mt-2 px-2 py-2 flex gap-1 justify-between text-sm font-medium leading-6 text-gray-900 bg-gray-400">
                                    <div className="flex-1 w-64">Producto</div>
                                    <div className="flex-initial w-20">Prescrito</div>
                                    <div className="flex-initial w-20">Despachado</div>
                                </div>

                                {mensajeError.trim() && (
                                    <div className="w-full mt-2 bg-red-200 text-red-600">{mensajeError}</div>
                                )}

                                <div className="flex py-2 gap-1">
                                    <div className="flex-1 w-64 justify-between text-base font-medium text-gray-900">
                                        <h3>{producto?.nombre}</h3>
                                        <p className="text-gray-500">Stock: {producto?.stock}</p>
                                    </div>
                                    <div className="flex-initial w-20">
                                        <input
                                            type="number"
                                            id="cant-req"
                                            value={productoModal?.cantidadrequerida}
                                            min={1}
                                            className="w-full rounded-md border-0 py-1.5 pl-4 pr-2 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                            onBlur={getLotesProducto}
                                            onChange={handleChangeCantidadRequerida}
                                            onKeyDown={(e: React.KeyboardEvent) => {
                                                if (e.keyCode === 9 || e.keyCode === 13) {
                                                    if (cantdisttotal() > 0) {
                                                        handleAcceptClick();
                                                    } else {
                                                        getLotesProducto();
                                                    }
                                                }
                                            }}
                                            readOnly={isRecetaElectronica}
                                        />
                                    </div>
                                    <div className="flex-initial w-20">
                                        <input
                                            type="number"
                                            id="cant-des"
                                            value={productoModal?.cantidaddespachada}
                                            readOnly
                                            className="w-full rounded-md border-0 py-1.5 pl-4 pr-2 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                </div>
                                <StockProductoBodegaList productoModal={productoModal} setProductoModal={setProductoModal} />
                                <div className="mt-4 flex justify-end text-center text-sm font-medium gap-2">
                                    <button
                                        type="button"
                                        className="rounded px-3 py-2 text-gray-500 bg-blue-50 hover:bg-blue-100"
                                        onClick={handleCancelClick}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        className="rounded px-3 py-2 font-medium leading-5 bg-blue-500 text-white hover:bg-blue-600"
                                        onClick={handleAcceptClick}
                                    >
                                        Aceptar
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
