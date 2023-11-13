import React, { ReactEventHandler, useEffect, useState } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import { graphql } from "@msp/shared";
import { useSelector } from "react-redux";
import { RootState } from "@presentation/stores";
import {Constantes} from "../../../../../../shared/src/helper/constantes";
import {IProductoByCodigo} from "@domain/models";
import {setDataGridRecord, setPageinfo} from "@presentation/actions";
import {format} from "date-fns";

interface FilterableListProps {
    // disabled: boolean;
    datagridLimit: number;
    datagridOffset:number;
    dispatch: any;
    placeholder: string;
    setDataGridRecord: (p: {dataGridRecord:any}) => void;
    setMensajeGridDespachos: (m: string) => void;
    setLoadingSearchDespachos: (status: boolean) => void;
}

interface SelectCriterioProps {
    criterio: string;
    setCriterio: (criterio: string) => void;
}

const SelectCriterio = ({ criterio, setCriterio }: SelectCriterioProps) => {
    const handleChange = (e: any) => {
        setCriterio(e.target.value.toLowerCase());
    };

    return (
        <div className="absolute inset-y-0 right-0 flex items-center">
            <label htmlFor="criterio" className="sr-only">
                Criterio busqueda
            </label>
            <select
                id="criterio"
                name="criterio"
                className="h-full rounded-md border-0 bg-transparent py-0 pl-2 pr-2 text-gray-500 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
                onChange={handleChange}
            >
                <option selected={criterio === "numerotransaccion"} value={"numerotransaccion"}>N° DESPACHO</option>
                <option selected={criterio === "documentorespaldo"} value={"documentorespaldo"}>RECETA</option>
                <option selected={criterio === "colaborador"} value={"colaborador"}>PACIENTE</option>
                <option selected={criterio === "turno"} value={"turno"}>N° TURNO</option>
            </select>
        </div>
    );
};

export function SearchDespacho({
    // disabled,
                                   datagridLimit,
                                   datagridOffset,
                                   dispatch,
    placeholder,
                                   setDataGridRecord,
    setMensajeGridDespachos,
    setLoadingSearchDespachos,
}: FilterableListProps) {
    const { useDespachoCollectionLazyQuery } = graphql;
    const [getDespachoCollectionLazyQuery] = useDespachoCollectionLazyQuery();
    // const [getProductoByCodigoLazyQuery] = useProductoByCodigoLazyQuery();
    const terminal: any = useSelector<RootState>((state) => state.terminal);
    const [criterio, setCriterio] = useState<string>("numerotransaccion");
    const [query, setQuery] = useState<string>("");

    useEffect(() => {
        setQuery("");
        setDataGridRecord({dataGridRecord:[]});
    }, [criterio]);

    // useEffect(() => {
    //     if (disabled) {
    //         setQuery("");
    //         setDespachosRadioGroup([]);
    //     }
    // }, [disabled]);

    const handleSearch = () => {
        setLoadingSearchDespachos(true);
        console.log(criterio);
        return searchDespacho();
    };

    // const searchDespacho = () => {
    //     console.log(query);
    //     getDespachoCollectionLazyQuery({
    //         variables: {
    //             inputWhere: {
    //                 entidadorigen_id:{is:parseFloat(localStorage.getItem('unicodigoEntidad') as any)},
    //                 usuariocreacion_id: { contains: localStorage.getItem("userId")},
    //                 tipotransaccion_id:{is: Constantes.TIPO_TRANSACCION_EGRESO_DESPACHO_PACIENTE},
    //                 // numerotransaccion: criterio === "numerotransaccion" ? query : null,
    //                 // codigoproducto: criterio === "sku" ? query : null,
    //                 numerotransaccion:{contains: query}
    //             },
    //             inputOrder: { asc: "id" },
    //         },
    //         onCompleted: (c: any) => {
    //             console.log('11111', c.despachoCollection.data);
    //             if (c.despachoCollection.data.length > 0) {
    //                 setDespachosRadioGroup(
    //                     c.despachoCollection.data.map((item: any) => {
    //                         return {
    //                             id: item.id,
    //                             numerotransaccion: item.numerotransaccion,
    //                             colaborador: item.colaborador.nombre,
    //                             fechaegreso: item.fechaegreso,
    //                             terminal: item.turno.terminal.nombre,
    //                             turno: item.turno.nombre,
    //                             documentorespaldo: item.documentorespaldo,
    //                             tipotransaccion: item.tipotransaccion.nombre,
    //                             usuariocreacion: item.usuariocreacion.nombre,
    //
    //                         };
    //                     })
    //                 );
    //             } else {
    //             console.log('elseeee', c.despachoCollection.data);
    //                 setDespachosRadioGroup([]);
    //                 setMensajeGridDespachos(`No se encontraron registros con el criterio: ${query}`);
    //             }
    //             setLoadingSearchDespachos(false);
    //         },
    //     });
    // };
    const searchDespacho = () => {
        const  inputWhere = {entidadorigen_id:{is:parseFloat(localStorage.getItem('unicodigoEntidad') as any)},
                usuariocreacion_id: { contains: localStorage.getItem("userId")},
                tipotransaccion_id:{is: Constantes.TIPO_TRANSACCION_EGRESO_DESPACHO_PACIENTE},
            };
        if (query.length > 0) {
            if (criterio === 'numerotransaccion') {
                Object.assign(inputWhere, {numerotransaccion:{contains: query}});
            }
            if (criterio === 'colaborador') {
                Object.assign(inputWhere, {colaborador: {nombre: {contains: query}}});
            }
            if (criterio === 'documentorespaldo') {
                Object.assign(inputWhere, {documentorespaldo: {contains: query}});
            }
            if (criterio === 'turno') {
                Object.assign(inputWhere, {turno: {numeroturno: {contains: query}}});
            }
        }
        getDespachoCollectionLazyQuery({variables:{
                inputPagination:{
                    limit:datagridLimit,
                    offset:datagridOffset
                },
                inputWhere,
                inputOrder:{
                    desc:'id'
                }
            },
            // fetchPolicy: cache,
            onCompleted:(c:any)=>{
                const pageInfo=c.despachoCollection.pageInfo;
                dispatch(
                    setPageinfo({
                        count:pageInfo.count,
                        hasNextPage:pageInfo.hasNextPage,
                        hasPreviousPage:pageInfo.hasPreviousPage,
                        limit:pageInfo.limit,
                        offset:pageInfo.offset
                    }))
                dispatch(setDataGridRecord({dataGridRecord:c.despachoCollection.data}))
            }
        })
    };

    useEffect(() => {
        if (query.length < 3) {
            setMensajeGridDespachos("");
        }
    }, [query]);

    function handleChangeSearchBar(e: React.ChangeEvent<HTMLInputElement>) {
        setQuery(e.target.value);
    }

    return (
        <div className="relative my-2">
            <span className="pointer-events-auto absolute top-2 left-2 h-6 w-6">
                <MagnifyingGlassIcon className="-ml-0.5 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
            </span>
            <input
                id="buscar-despacho"
                name="buscar-despacho"
                type="text"
                autoComplete="buscar-despacho"
                className="block w-full rounded-md border-0 px-8 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                // disabled={disabled}
                placeholder={placeholder}
                value={query}
                onChange={handleChangeSearchBar}
                onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.keyCode === 9 || e.keyCode === 13) {
                        if (query.length >= 2 || query.length === 0) {
                            handleSearch();
                        }
                    }
                }}
            />
            <SelectCriterio criterio={criterio} setCriterio={setCriterio} />
        </div>
    );
}
