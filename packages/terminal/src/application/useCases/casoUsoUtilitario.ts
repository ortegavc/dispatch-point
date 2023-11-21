import { MouseEvent } from "react"


export interface utilitario {

	navegacion:navegacion,

	isEditRecord: boolean
    isNewRecord:boolean
    isDeleteRecord:boolean
    isErrorRecord:boolean
    isCompleteRecord:boolean
	loadView:boolean

	cache:string

	viewModal:viewModal
	viewModalNew:viewModal
	viewDrawer:viewDrawer
	viewGridModal:viewGridModal
	viewGridModalNew:viewGridModal

	pageInfo: pageInfo

	pageInfoNew: pageInfo
	datagridLimit: number
	datagridOffset: number
	datagridWhere: any
	datagridOrder: any
	datagridLimitNew: number
	datagridOffsetNew: number
	datagridWhereNew: any
	datagridOrderNew: any
	dataSaveSuccess: boolean,
	dataSaveError: boolean,
	dataSaveRecord: any,
	entidadesList: any,
	dataGridRecord: any,
	dataGridRecordNew: any,
	datosBusquedaFiltro: any,

}

interface navegacion {
	formularioNavegacion:boolean,
	recordNavegacion:boolean,
	searchNavegacion:boolean,
	newItemNavegacion:boolean,
	etiquetaNavegacion:boolean
}

interface viewModal{
	open:boolean
}

interface viewDrawer{
	open:boolean
}


interface viewGridModal{
	open:boolean
	title:string
	opt:string
	data:any
}



interface pageInfo{
	count: number | null
	hasNextPage: false
	hasPreviousPage: false
	limit: number | null
	offset: number | null
}



export const initialStateUtil:utilitario={
	navegacion: {
		formularioNavegacion: true,
		recordNavegacion: false,
		searchNavegacion: false,
		newItemNavegacion: false,
		etiquetaNavegacion: false
	},
	viewModal: {
		open: false
	},
	viewModalNew: {
		open: false
	},
	viewDrawer: {
		open: false
	},
	viewGridModal: {
		open: false,
		title: '',
		opt: 'N',
		data: ''
	},
	viewGridModalNew:{
		open:false,
		title:'',
		opt:'',
		data:''
	},
	pageInfo:{
		count: 0,
		hasNextPage: false,
		hasPreviousPage: false,
		limit: 0,
		offset: 0
	},
	pageInfoNew:{
		count: 0,
		hasNextPage: false,
		hasPreviousPage: false,
		limit: 0,
		offset: 0
	},
	isEditRecord: false,
    isNewRecord:true,
    isDeleteRecord:false,
    isErrorRecord:false,
    isCompleteRecord:false,

	loadView:false,

	cache:'cache-first',

	datagridLimit: 10,
	datagridOffset: 0,
	datagridWhere: null,
	datagridOrder: null,
	dataGridRecord: [],
	dataGridRecordNew: [],

	datagridLimitNew: 10,
	datagridOffsetNew: 0,
	datagridWhereNew: null,
	datagridOrderNew: null,

	dataSaveSuccess: false,
	dataSaveError: false,
	dataSaveRecord: null,

	entidadesList: null,

	datosBusquedaFiltro:null,

}
