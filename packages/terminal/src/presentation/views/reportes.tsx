import React, { useEffect, useState } from 'react';
import {Datatable,graphql} from '@msp/shared'
import { useSelector,useDispatch } from "react-redux";
import { RootState } from "@presentation/stores";
import { setDatagridPaginationLimit, setDatagridPaginationOffset,
    setPageinfo,setDataGridRecord,
} from '@presentation/actions';

interface IGridValues  {
    name: string;
    selector: string|null
    type:string
    visible:boolean|null
    sortable?:boolean|null
    width:string|null,
    status?: string|null
    }

export function Reportes() {

    const dispatch= useDispatch();
    const {useProductoBodegaCollectionLazyQuery}=graphql;
    const [ getProductoBodegaCollection,{loading}] = useProductoBodegaCollectionLazyQuery();
    const { datagridLimit, datagridOffset,viewGridModal,viewGridModalNew,viewDrawer,pageInfo,dataGridRecord,cache,datagridWhere }:any= useSelector<RootState>( (state) => state.utilitario);

    const columns:IGridValues[] =[	
		{ name: 'N°', selector: 'num', type: 'string', visible: true, width:'60px' },		
		{ name:'Bodega',selector:'bodega.nombre', type:'string',visible:true,sortable:true,width:'300px' },	
	]

    useEffect(()=>{
		
		getProductoBodegaCollection({
			variables:{
				inputPagination:{
					limit:datagridLimit,
					offset:datagridOffset
				},								
			},
			fetchPolicy: cache,
			onCompleted:(c:any)=>{				
				const pageInfo=c.productoBodegaCollection.pageInfo;
				dispatch(
					setPageinfo(
						{
							count:pageInfo.count,
							hasNextPage:pageInfo.hasNextPage,
							hasPreviousPage:pageInfo.hasPreviousPage,
							limit:pageInfo.limit,
							offset:pageInfo.offset
						}
					)
				)
				dispatch(setDataGridRecord({dataGridRecord:c.productoBodegaCollection.data}))				
			}
		})
	
	},[datagridLimit,datagridOffset,datagridWhere]);

  return (
   
    <div className="flex justify-center items-center h-screen">
    <div className="text-center">
    <Datatable 
			dispatch={dispatch} 
			datos={dataGridRecord} 
			pageInfo={pageInfo} 
			cabecera={columns} 
			//onhandleClick={onhandleClick} 
			//permisos={btnSegurity({onEdit:true,onView:true,onDelete:true})} 
			load={loading} 
			fixed={true}
			//estados={statusView()}
			metodos={{setDatagridPaginationLimit, setDatagridPaginationOffset}}
			variables={{datagridLimit, datagridOffset}}
			viewGridModal={viewGridModal}
			viewGridModalNew={viewGridModalNew}
			//setOpen={setViewGridModal}
			//setOpenNew={setViewGridModalNew}
			view={'dasd'}			
			viewDrawer={viewDrawer}
		/>
    </div>
  </div>
  );
}


