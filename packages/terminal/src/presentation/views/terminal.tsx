import React, { useEffect, useState, useRef, KeyboardEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, SubmitHandler } from "react-hook-form";
import { AdjustmentsHorizontalIcon, TrashIcon } from "@heroicons/react/20/solid";
import { createDespachoService } from "@application/services/despachoCreateService";
import { casoUsoRecetaElectronica } from "@application/useCases";
import { graphql, Loader, Spinner, SearchButton } from "@msp/shared";
import {
    IDespacho,
    IDespachoDetalle,
    IPacienteIdentificacion,
    IProducto,
    IStockProductoBodegaItem,
    ModalProps,
} from "@domain/models";
import { IRecetaDetalle, IRecetaElectronica } from "@infrastructure/adapters/recetaElectronica.Model";
import { addMedicamento, deleteMedicamento, updateDespacho, updateMedicamento } from "@presentation/actions";
import { RootState } from "@presentation/stores";
import { InfoDialog, TurnoCloseButton } from "./components";
import { SearchBar, ModalDistribucionLote, GridProductos, RadioGroupTipoReceta } from "./components/forms";
import { BotonImprimir } from "./imprimir/botonImprimir";
import { error } from "console";

function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(" ");
}

export function Terminal() {
    const dispatch = useDispatch();
    const datosDespacho = useSelector((state: RootState) => state.despacho);
    const terminal: any = useSelector<RootState>((state) => state.terminal);
    const [defaultValues] = useState<IDespacho>(datosDespacho);
    const navigate = useNavigate();
    const [mensajeGridProductos, setMensajeGridProductos] = useState<string>("");
    const [infoDialogProps, setInfoDialogProps] = useState<ModalProps | any>({ isOpen: false });

    const {
        control,
        formState: { errors },
        handleSubmit,
        register,
        reset,
        watch,
    } = useForm<IDespacho>({ defaultValues });

    const {
        useDespachoCreateMutation,
        useProductoStockBodegaLazyQuery,
        useRecetaLazyQuery,
        usePacienteIdentificacionLazyQuery,
    } = graphql;
    const [getPacienteIdentificacionLazyQuery] = usePacienteIdentificacionLazyQuery();
    const [getProductoStockBodegaLazyQuery] = useProductoStockBodegaLazyQuery();
    const [getRecetaLazyQuery] = useRecetaLazyQuery();
    const [setDespachoCreate] = useDespachoCreateMutation();
    const [isRecetaElectronica, setEsRecetaElectronica] = useState<boolean>(false);
    const [btnSubmitDisabled, setBtnSubmitDisabled] = useState<boolean>(false);
    const [modalDistLoteIsOpen, setModalDistLoteIsOpen] = useState<boolean>(false);
    const [productosRadioGroup, setProductosRadioGroup] = useState<IProducto[]>([]);
    const [recetaProductos, setRecetaProductos] = useState<IProducto[]>([]); // Lista de productos seleccionados consolidada, usada para presentación
    const [productoModal, setProductoModal] = useState<IProducto | any>(null);
    const [productoGridSelected, setProductoGridSelected] = useState<IProducto | null>(null);
    const [loadingSearchProducts, setLoadingSearchProducts] = useState<boolean>(false);
    const [isSearchingPaciente, setIsSearchingPaciente] = useState<boolean>(false);
    const [isSearchingReceta, setIsSearchingReceta] = useState<boolean>(false);
    const botonImprimirRef = React.useRef<any>(null);

    const editarDistribucionLotes = (producto: IProducto) => {
        console.log("editarDistribucionLotes invoked for", producto);
        setProductoModal(producto);
        openCloseModalDistLote();
    };

    const addLotesDespachoDetalle = (lotes: IStockProductoBodegaItem[], oid: string) => {
        lotes.forEach((lote: IStockProductoBodegaItem) => {
            dispatch(
                addMedicamento({
                    cantidaddespachada: lote.CANTIDADDISTRIBUIDA ?? 0,
                    cantidaddispensada: 0, // en receta manual es cero, sino en debe colocar valor que retorna receta electronica
                    cantidadrequerida: productoModal.cantidadrequerida,
                    lote_id: parseInt(lote.LOTEID),
                    producto_id: lote.PRODUCTOID,
                    oid: oid,
                })
            );
        });
    };

    const cancelarDistribucionLote = () => {
        setModalDistLoteIsOpen(false);
        setProductoModal(null);
    };

    const finalizarDistribucionLote = () => {
        console.log("finalizarDistribucionLote");
        const index = recetaProductos.findIndex((item: IProducto) => item.id === productoModal.id);
        if (index >= 0) {
            const producto = { ...recetaProductos[index] };
            console.log("finalizarDistribucionLote: producto ya esta en recetaProductos", producto);
            if (JSON.stringify(producto) !== JSON.stringify(productoModal)) {
                console.log("finalizarDistribucionLote: actualizar recetaProductos");
                // Actualizar receta, usada en form visual
                const tmpReceta = [...recetaProductos];
                tmpReceta[index] = productoModal;
                setRecetaProductos(tmpReceta);
                // Actualizar state en redux
                if (datosDespacho.despachodetalle.length) {
                    // Actualizar lotes a despachodetalle en storage de redux
                    console.log("Actualizar lotes a despachodetalle en storage de redux");
                    const tmpDespachoDetalle = [...datosDespacho.despachodetalle].map((lote: IDespachoDetalle, index) => {
                        if (lote.producto_id === productoModal.id) {
                            return { ...lote, cantidaddespachada: productoModal.lotes[index].CANTIDADDISTRIBUIDA };
                        }
                        return { ...lote };
                    });
                    console.log("finalizarDistribucionLote: actualizar despachoDetalle:", tmpDespachoDetalle);
                    dispatch(updateMedicamento(tmpDespachoDetalle));
                } else {
                    console.log("Agregar lotes a despachodetalle en storage de redux", productoModal.oid);
                    // Agregar lotes a despachodetalle en storage de redux
                    addLotesDespachoDetalle(productoModal.lotes, productoModal.oid);
                }
            }
        } else {
            // Finalizar Distribucion Lote Receta Manual
            setRecetaProductos([...recetaProductos, productoModal]);
            // Agregar lotes a despachodetalle en storage de redux
            addLotesDespachoDetalle(productoModal.lotes, productoModal.oid);
        }
        setModalDistLoteIsOpen(false);
        setProductoModal(null);
    };

    /**
     * Cambios en cantidades de productos que no contienen lote
     *
     * @param e
     */
    const handleChangeCantidad = (e: React.ChangeEvent<HTMLInputElement>) => {
        const cantidad = parseInt(e.target.value);
        const id = parseInt(e.target.id.slice(9));
        const tipo = e.target.id.includes("des") ? "cantidaddespachada" : "cantidadrequerida";

        let despachodetalle = [...datosDespacho.despachodetalle];
        let indexDespachoDetalle = despachodetalle.findIndex((item: IDespachoDetalle) => item.producto_id === id);
        let itemDespachoDetalle = { ...despachodetalle[indexDespachoDetalle] };

        let recetaProductosTmp = [...recetaProductos];
        let indexRecetaProducto = recetaProductosTmp.findIndex((item: IProducto) => item.id === id);
        let itemRecetaProducto = { ...recetaProductosTmp[indexRecetaProducto] };

        itemDespachoDetalle[tipo] = cantidad;
        itemRecetaProducto[tipo] = cantidad;

        despachodetalle[indexDespachoDetalle] = itemDespachoDetalle;
        recetaProductosTmp[indexRecetaProducto] = itemRecetaProducto;
        dispatch(updateMedicamento(despachodetalle));
        setRecetaProductos(recetaProductosTmp);
    };

    const onSubmit: SubmitHandler<IDespacho> = (data) => {
        console.log("SubmitHandler started");
        const mutator: {} = { create: setDespachoCreate };
        // Format the date as "YYYY-MM-DD"
        const formattedDate = new Date().toISOString().slice(0, 10);
        if (!recetaProductos.length) {
            setInfoDialogProps({
                parrafo: "No hay productos en la lista de despacho.",
                titulo: "Despacho de recetas",
                isOpen: true,
            });
        } else if (recetaProductos.some((item) => !item.cantidaddespachada)) {
            setInfoDialogProps({
                parrafo: "Revisar items con cantidad despachada igual a cero.",
                titulo: "Despacho de recetas",
                isOpen: true,
            });
        } else {
            setBtnSubmitDisabled(true);
            // Descartar lotes no utilizados
            data.despachodetalle = data.despachodetalle.filter((item) => item.cantidaddespachada > 0);
            // POST
            createDespachoService({ ...data, ...{ fechareceta: formattedDate, turno_id: terminal.turno.id } }, mutator)
                .then((response: any) => {
                    // You can access the response here
                    if (response?.despachoCreate.status) {
                        if (botonImprimirRef.current) {
                            botonImprimirRef.current.handlePrint();
                        }
                    } else {
                        setBtnSubmitDisabled(false);
                    }
                    setInfoDialogProps({
                        parrafo: response?.despachoCreate.message,
                        titulo: "Despacho de recetas",
                        isOpen: true,
                    });
                })
                .catch((error) => {
                    // Handle errors here
                    console.error("Mutation error:", error);
                    setBtnSubmitDisabled(false);
                    setInfoDialogProps({
                        parrafo: "Se ha presentado un error, por favor reintentar.",
                        titulo: "Despacho de recetas",
                        isOpen: true,
                    });
                })
                .finally(() => {
                    console.log("Submit End");
                });
        }
    };

    // Watch in Field Array
    const { fields, remove, append } = useFieldArray({
        name: "despachodetalle",
        control,
    });

    const cancelar = () => {
        setRecetaProductos([]);
        dispatch(updateDespacho(defaultValues));
    };

    const closeInfoDialog = () => {
        setInfoDialogProps({ isOpen: !infoDialogProps.isOpen, parrafo: "", titulo: "" });
    };

    const searchPaciente = () => {
        getPacienteIdentificacionLazyQuery({
            variables: {
                identificacion: datosDespacho.paciente.identificacion,
            },
            onCompleted: async ({ pacienteIdentificacion }: any) => {
                if (pacienteIdentificacion) {
                    const paciente: IPacienteIdentificacion = pacienteIdentificacion;
                    const pacienteUpdated = { ...datosDespacho.paciente, ...{ nombre: paciente.nombre, id: paciente.id } };
                    const datosDespachoUpdated = { ...datosDespacho, paciente: pacienteUpdated };
                    dispatch(updateDespacho(datosDespachoUpdated));
                }
            },
        });
    };

    //console.log("Validation errors", errors);

    useEffect(() => {
        console.log("state.terminal", terminal);
        if (!terminal.id) {
            navigate("/terminal");
        }
    }, [terminal]);

    useEffect(() => {
        if (isRecetaElectronica) {
            setMensajeGridProductos("");
        }
    }, [isRecetaElectronica]);

    useEffect(() => {
        console.log("useEffect reset(datosDespacho)", datosDespacho);
        reset(datosDespacho);
    }, [datosDespacho, reset]);

    // const watchFields = watch(["numeroreceta"]); // you can also target specific fields by their names
    // Callback version of watch.  It's your responsibility to unsubscribe when done.
    useEffect(() => {
        const subscription = watch((value, { name, type }) => {
            if (name !== undefined && type === "change") {
                let pattern = /^despachodetalle/;
                if (pattern.test(name)) {
                    dispatch(updateMedicamento(value.despachodetalle));
                }
                dispatch(updateDespacho(value));
            }
        });

        return () => subscription.unsubscribe();
    }, [watch]);

    useEffect(() => {
        if (productoGridSelected !== null) {
            // Check if an object with the same id does not already exist in the array
            const isNotInArray = !recetaProductos.some((item: IProducto) => item.id === productoGridSelected.id);

            if (isNotInArray) {
                // If it's not in the array, push it
                getProductoStockBodegaLazyQuery({
                    variables: {
                        bodegaId: terminal.bodega.id,
                        productoId: productoGridSelected.id,
                    },
                    fetchPolicy: "cache-and-network",
                    onCompleted: (c: any) => {
                        productoGridSelected.stock = c.productoStockBodega.length
                            ? c.productoStockBodega[0].saldodisponible
                            : 0;

                        if (productoGridSelected.stock) {
                            if (productoGridSelected.manejaLote) {
                                setProductoModal({
                                    ...productoGridSelected,
                                    ...{
                                        cantidaddespachada: 0,
                                        cantidadrequerida: 1,
                                        lotes: [],
                                    },
                                });

                                openCloseModalDistLote();

                                // Los productos que requieren distribución por lote se agregan al finalizar el modal de distribución
                            } else {
                                console.log("Producto no maneja lote", productoGridSelected);

                                setRecetaProductos([...recetaProductos, productoGridSelected]);
                                dispatch(
                                    addMedicamento({
                                        cantidaddespachada: 0,
                                        cantidaddispensada: 0,
                                        cantidadrequerida: 0,
                                        lote_id: null,
                                        producto_id: productoGridSelected.id,
                                    })
                                );
                            }
                        } else {
                            setInfoDialogProps({
                                parrafo: "El producto seleccionado no tiene stock.",
                                titulo: "Despacho de recetas",
                                isOpen: true,
                            });
                        }
                    },
                    onError: () => {},
                });
            }
        }
    }, [productoGridSelected]);

    function handleClickSearchReceta() {
        if (datosDespacho.numeroreceta.trim()) {
            setIsSearchingReceta(true);
            getRecetaLazyQuery({
                variables: {
                    oid: datosDespacho.numeroreceta.trim(),
                    bodega_id: terminal.bodega.id,
                },
                onCompleted: async (data: any) => {
                    setIsSearchingReceta(false);
                    const recetaElectronica: IRecetaElectronica = data?.Receta;
                    const objetoDespacho: IDespacho = await casoUsoRecetaElectronica(recetaElectronica);
                    dispatch(updateDespacho(objetoDespacho)); // Guardar datos en state.despacho, solo header, no detalle
                    // Agregar items de receta electronica al componente de lista de receta
                    const productos = recetaElectronica.recetaDetalle
                        .filter((item: IRecetaDetalle) => item.cantidad_dispensada < item.cantidad_prescrita) // filtrar items con cantidades pendientes de dispensar
                        .map((item: IRecetaDetalle): IProducto => {
                            return {
                                cantidaddespachada: 0,
                                cantidadrequerida: item.cantidad_prescrita - item.cantidad_dispensada,
                                codigoproducto: item.producto.codigoproducto,
                                estado: true,
                                id: item.producto.id,
                                lotes: [],
                                manejaLote: !!item.producto.manejalote,
                                nombre: item.producto.nombre,
                                oid: item.oid,
                                stock: item.producto.productostockbodega?.saldo ?? 0,
                                unidadmedida_id: item.producto.unidadmedidaproducto.id,
                            };
                        });
                    setRecetaProductos(productos);
                },
                onError: (e: any) => {
                    setIsSearchingReceta(false);
                    setInfoDialogProps({
                        parrafo:
                            "Se ha detectado un error en la consulta de receta eléctronica, por favor verfique el número ingresado.",
                        titulo: "Despacho de recetas",
                        isOpen: true,
                    });
                    console.error(e);
                },
            });
        }
    }

    function eliminarProductoReceta(productId: number) {
        dispatch(deleteMedicamento({ producto_id: productId }));
        setRecetaProductos(recetaProductos.filter((item: IProducto) => item.id !== productId));
    }

    function openCloseModalDistLote() {
        setModalDistLoteIsOpen(!modalDistLoteIsOpen);
    }

    return (
        <div className="isolate px-7 py-4 min-h-screen mb-60">
            <TurnoCloseButton />

            <BotonImprimir recetaProductos={recetaProductos} ref={botonImprimirRef} />

            <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Despacho de Recetas</h2>
            </div>
            <div className="grid grid-cols-1 gap-x-4 gap-y-2 md:grid-cols-2">
                <div className="">
                    <div className="border rounded px-2 py-2">
                        <SearchBar
                            disabled={isRecetaElectronica}
                            loadingSearchProducts={loadingSearchProducts}
                            setProductosRadioGroup={setProductosRadioGroup}
                            setMensajeGridProductos={setMensajeGridProductos}
                            setLoadingSearchProducts={setLoadingSearchProducts}
                        />
                        {loadingSearchProducts && <Loader />}
                        {!loadingSearchProducts && productosRadioGroup.length ? (
                            <GridProductos
                                productoGridSelected={productoGridSelected}
                                setProductoGridSelected={setProductoGridSelected}
                                productosRadioGroup={productosRadioGroup}
                                setProductosRadioGroup={setProductosRadioGroup}
                            />
                        ) : (
                            <p>{mensajeGridProductos}</p>
                        )}
                    </div>
                </div>

                {/* Formulario Despacho Receta */}
                <div className="">
                    <form className="mx-auto max-w-full" onSubmit={handleSubmit(onSubmit)}>
                        <div className="grid grid-cols-1 gap-x-1 sm:grid-cols-2">
                            <div className="sm:grid-cols-1 py-6">
                                <RadioGroupTipoReceta
                                    emiteRecetaElectronica={terminal.recetaElectronica}
                                    setTipoReceta={setEsRecetaElectronica}
                                />
                                {/* <label htmlFor="fecha-receta" className="block text-sm font-semibold leading-6 text-gray-900">
                                    Fecha
                                </label>
                                <div className="mt-1">
                                    <input
                                        type="date"
                                        id="fecha-receta"
                                        autoComplete="fecha-receta"
                                        className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                    />
                                </div> */}
                            </div>
                            <div className="sm:grid-cols-1">
                                <label htmlFor="no-receta" className="block text-sm font-semibold leading-6 text-gray-900">
                                    No. Receta
                                </label>
                                <div className="mt-0 relative">
                                    {isRecetaElectronica && (
                                        <SearchButton
                                            handleClickSearch={handleClickSearchReceta}
                                            isSearching={isSearchingReceta}
                                        />
                                    )}
                                    <input
                                        type="text"
                                        id="no-receta"
                                        autoComplete="no-receta"
                                        className="block w-full rounded-md border-0 px-3.5 py-1.5 text-gray-900 text-right shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                        {...register("numeroreceta", {
                                            required: "Número de receta requerido",
                                            pattern: {
                                                value: /^(\d{4,10}|\d{1}\.\d{6}\.\d{8})$/i,
                                                message: "Formato incorrecto",
                                            },
                                        })}
                                        onKeyDown={(e: React.KeyboardEvent) => {
                                            if (e.keyCode === 9 || e.keyCode === 13) {
                                                if (isRecetaElectronica) {
                                                    handleClickSearchReceta();
                                                }
                                            }
                                        }}
                                    />
                                    {errors.numeroreceta && (
                                        <p role="alert" className="mt-1 truncate text-xs leading-5 text-red-500">
                                            {errors.numeroreceta.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label htmlFor="dni-paciente" className="block text-sm font-semibold leading-6 text-gray-900">
                                    Identificación Paciente
                                </label>
                                <div className="mt-0 relative">
                                    {!isRecetaElectronica && (
                                        <SearchButton handleClickSearch={searchPaciente} isSearching={isSearchingPaciente} />
                                    )}
                                    <input
                                        type="text"
                                        id="dni-paciente"
                                        autoComplete="dni-paciente"
                                        className="block w-full rounded-md border-0 px-3.5 py-1.5 text-gray-900 text-right shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                        readOnly={isRecetaElectronica}
                                        {...register("paciente.identificacion", {
                                            required: "Identificación de paciente requerido",
                                            pattern: {
                                                value: /^(\d{4,10})$/i,
                                                message: "Formato incorrecto",
                                            },
                                        })}
                                        onKeyDown={(e: React.KeyboardEvent) => {
                                            if (e.keyCode === 9 || e.keyCode === 13) {
                                                searchPaciente();
                                            }
                                        }}
                                    />
                                    {errors.paciente?.identificacion && (
                                        <p role="alert" className="mt-1 truncate text-xs leading-5 text-red-500">
                                            {errors.paciente.identificacion.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="nombre-paciente"
                                    className="block text-sm font-semibold leading-6 text-gray-900"
                                >
                                    Nombre Paciente
                                </label>
                                <div className="mt-0">
                                    <input
                                        type="text"
                                        id="nombre-paciente"
                                        autoComplete="nombre-paciente"
                                        className="block w-full rounded-md border-0 px-3.5 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                        readOnly={isRecetaElectronica}
                                        {...register("paciente.nombre", {
                                            required: "Nombre de paciente requerido",
                                            minLength: {
                                                value: 6,
                                                message: "Nombre de paciente debe tener mínimo seis caracteres",
                                            },
                                            pattern: {
                                                value: /^[A-Za-z\s'-]+$/i,
                                                message: "Formato incorrecto",
                                            },
                                        })}
                                    />
                                    {errors.paciente?.nombre && (
                                        <p role="alert" className="mt-1 truncate text-xs leading-5 text-red-500">
                                            {errors.paciente.nombre.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="col-span-full mt-2 px-2 py-2 flex gap-1 justify-between text-sm font-medium leading-6 text-gray-900 bg-gray-400">
                                <div className="flex-1 w-64">Producto</div>
                                <div className="flex-initial w-20">Prescrito</div>
                                <div className="flex-initial w-20">Despachado</div>
                                <div className="flex-initial w-10"></div>
                                <div className="flex-initial w-10"></div>
                            </div>
                            <div className="col-span-full border-b border-gray-900/10 max-h-64 overflow-y-auto">
                                <div className="flow-root">
                                    <ul role="list" className="divide-y divide-gray-200">
                                        {recetaProductos.map((product, index) => (
                                            <li key={product.id} className="flex py-2 gap-1">
                                                <div className="flex-1 w-64 justify-between text-base font-medium text-gray-900">
                                                    <h3>{product.nombre}</h3>
                                                    <p className="mt-1 text-sm text-gray-500">SKU: {product.codigoproducto}</p>
                                                    <p className="text-gray-500">Stock: {product.stock}</p>
                                                </div>
                                                <div className="flex-initial w-20">
                                                    <input
                                                        type="number"
                                                        id={`cant-req-${product.id}`}
                                                        className="w-full rounded-md border-0 py-1.5 pl-4 pr-2 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                                        value={product.cantidadrequerida}
                                                        min={0}
                                                        readOnly={product.manejaLote}
                                                        onChange={handleChangeCantidad}
                                                    />
                                                </div>

                                                <div className="flex-initial w-20">
                                                    <input
                                                        type="number"
                                                        id={`cant-des-${product.id}`}
                                                        className="w-full rounded-md border-0 py-1.5 pl-4 pr-2 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                                        max={product.stock}
                                                        min={0}
                                                        value={product.cantidaddespachada}
                                                        readOnly={product.manejaLote}
                                                        onChange={handleChangeCantidad}
                                                    />
                                                </div>
                                                <div className="flex-initial w-10">
                                                    {product.manejaLote && (
                                                        <button
                                                            type="button"
                                                            className="px-2 py-2 rounded bg-gray-600 font-medium text-center hover:bg-gray-500 disabled:opacity-75"
                                                            onClick={() => editarDistribucionLotes(product)}
                                                        >
                                                            <AdjustmentsHorizontalIcon
                                                                className="text-white h-5"
                                                                aria-hidden="true"
                                                            />
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="flex-initial w-10">
                                                    <button
                                                        type="button"
                                                        className="px-2 py-2 rounded bg-red-600 font-medium text-center hover:bg-red-500"
                                                        onClick={() => eliminarProductoReceta(product.id)}
                                                    >
                                                        <TrashIcon className="text-white h-5" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="dni-receptor" className="block text-sm font-semibold leading-6 text-gray-900">
                                    Identificación Receptor
                                </label>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        id="dni-receptor"
                                        autoComplete="dni-receptor"
                                        className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 text-right shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                        {...register("identificareceptor", {
                                            required: "Identificación del receptor requerido",
                                            pattern: {
                                                value: /^(\d{4,10})$/i,
                                                message: "Formato incorrecto",
                                            },
                                        })}
                                    />
                                    {errors.identificareceptor && (
                                        <p role="alert" className="mt-1 truncate text-xs leading-5 text-red-500">
                                            {errors.identificareceptor.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="nombre-receptor"
                                    className="block text-sm font-semibold leading-6 text-gray-900"
                                >
                                    Nombre Receptor
                                </label>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        id="nombre-receptor"
                                        autoComplete="nombre-receptor"
                                        className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                        {...register("nombrereceptor", {
                                            required: "Nombre de receptor requerido",
                                            minLength: {
                                                value: 6,
                                                message: "Nombre de paciente debe tener mínimo seis caracteres",
                                            },
                                            pattern: {
                                                value: /^[A-Za-z\s'-]+$/i,
                                                message: "Formato incorrecto",
                                            },
                                        })}
                                    />
                                    {errors.nombrereceptor && (
                                        <p role="alert" className="mt-1 block w-full truncate text-xs leading-5 text-red-500">
                                            {errors.nombrereceptor.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="mt-2 col-span-full">
                                <input
                                    type="text"
                                    id="nombre-emisor"
                                    autoComplete="nombre-emisor"
                                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                    placeholder="Ingrese nombres y apellidos del profesional que emitió la receta"
                                    readOnly={isRecetaElectronica}
                                    {...register("emisor", {
                                        required: "Nombre de emisor de receta requerido",
                                        minLength: {
                                            value: 8,
                                            message: "Nombre del emisor debe tener mínimo ocho caracteres",
                                        },
                                        pattern: {
                                            value: /^[A-Za-z\s'-]+$/i,
                                            message: "Formato incorrecto",
                                        },
                                    })}
                                />
                                {errors.emisor && (
                                    <p role="alert" className="mt-1 truncate text-xs leading-5 text-red-500">
                                        {errors.emisor.message}
                                    </p>
                                )}
                            </div>
                            <div className="mt-2 col-span-full">
                                <input
                                    type="text"
                                    id="observacion"
                                    autoComplete="observacion"
                                    className="block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 sm:text-sm sm:leading-6"
                                    placeholder="Observación"
                                    {...register("observacion")}
                                />
                            </div>
                            <div className="mt-2 flex items-center justify-end gap-x-2 col-span-full">
                                <button
                                    type="button"
                                    className="rounded px-3 py-2 text-center font-medium bg-blue-50 hover:bg-blue-100"
                                    onClick={cancelar}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className={`rounded px-3 py-2 text-center font-medium leading-5 ${
                                        btnSubmitDisabled
                                            ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                            : "bg-blue-500 text-white hover:bg-blue-600"
                                    }`}
                                    disabled={btnSubmitDisabled}
                                >
                                    Aceptar
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
            <InfoDialog {...infoDialogProps} onClose={closeInfoDialog} />
            <ModalDistribucionLote
                isOpen={modalDistLoteIsOpen}
                isRecetaElectronica={isRecetaElectronica}
                producto={productoModal}
                setProducto={setProductoModal}
                cancelar={cancelarDistribucionLote}
                finalizar={finalizarDistribucionLote}
            />
        </div>
    );
}
