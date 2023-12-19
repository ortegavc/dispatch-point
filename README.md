# Proyecto Front-end para Sistema: Terminal de Despacho de Medicamentos e Insumos Médicos.
**ESTADO**: ACTIVO
### Tabla de contenidos
1. [Autores](#autores)
2. [Fases del proyecto](#fases)
3. [Aspectos funcionales](#aspectos-funcionales)
4. [Aspectos técnicos](#aspectos-técnicos)
5. [Procedimiento de instalación](#procedimiento-de-instalación)
6. [Otros documentos](#otros-documentos)
7. [DevOps](#devops)
## Autores
* **Álvaro Sánchez** / MSP - Arquitecto de Software / alvaro.sanchez@msp.gob.ec
* **Cristian Ortega** / MSP - Responsable Técnico / cristhian.ortega@msp.gob.ec
* **Lorena García** / MSP - Responsable Técnico / lorena.garcia@msp.gob.ec

## Fases
- [X] Planificación
- [X] Implementación
- [ ] Pruebas
- [ ] Producción

### Objetivo:

El objetivo principal de la aplicación de terminal de despacho de medicamentos, insumos y dispositivos en farmacias, integrada al sistema de inventario nacional de medicamentos del Ministerio de Salud Pública del Ecuador, es mejorar la gestión de recursos médicos y garantizar una atención médica segura, eficiente y oportuna para los pacientes.

## Información de la Aplicación

- **Nombre de la Aplicación**: Aplicación de Terminal de Despacho de Medicamentos e Insumos Médicos.

- **Descripción**: Esta aplicación es una herramienta esencial en el sistema de atención médica del Ecuador, diseñada para gestionar el despacho de medicamentos, insumos médicos y dispositivos. Integrada al sistema de inventario nacional de medicamentos del Ministerio de Salud Pública, su objetivo principal es garantizar una atención médica segura, eficiente y oportuna para los pacientes.

## Características Clave

1. **Gestión de Recetas**:
   - Posibilidad de despachar tanto recetas manuales como electrónicas, permitiendo una atención médica ágil y precisa.

2. **Control de Usuarios y Seguridad**:
   - Acceso restringido a personal autorizado para garantizar la confidencialidad de la información del paciente y la seguridad del inventario.

3. **Configuración de Terminales**:
   - Adaptabilidad a las necesidades específicas de diferentes bodegas y farmacias en entidades médicas, asegurando una gestión eficiente de recursos.

4. **Integración con el Inventario Nacional**:
   - Conexión en tiempo real con el sistema de inventario nacional del Ministerio de Salud Pública para garantizar el acceso a información actualizada sobre el inventario de medicamentos y suministros médicos.


## Beneficios

- Asegura la disponibilidad de medicamentos y suministros médicos en todo el país.
- Agiliza la atención al paciente y reduce los errores en la dispensación de medicamentos.
- Contribuye a la seguridad y confidencialidad de la información del paciente.
- Facilita la gestión y el control de recursos en entidades médicas.


### Arquitectura

- Microfrontend


La organización interna de archivos en cada microfrontend tiene un enfoque de arquitectura limpia (Clean Architecture) y utilizando patrones de diseño recomendados por react js como es Flux , HOC, Children, dispatchEvent, entre otros que más adelante se describe a detalle.

### Herramientas

Lenguaje de programación: Javascript / typescript

- Framework: Single-spa con React js

### A quien va dirigido:

Desarrolladores y DevOps

## Aspectos Técnicos


### Pre-requisitos

*   Node js: 18.13.0 LTS
*   Npm
*   Yarn

### Fix Unable to Run Yarn in Windows Terminal – PowerShell
Si tiene problemas para ejecutar yarn en sistema operativo Windows, abra PowerShell como administrador y ejecute 
"Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy Unrestricted"

### Clonar proyecto

```plaintext
$ git clone https://git.msp.gob.ec/microservicios/proyectos/frontend/app_inventario_despacho.git
```
### Instalar las dependencias del proyecto

```plaintext
$ cd app_inventario_despacho
$ yarn install
$ yarn codegen
```

### Ejecutar 
```plaintext
$ yarn start
```

###  Compilar el código de la aplicación
Es recomendable borrar el código compilado durante el desarrollo y las pruebas.

- Borrar las dependencias y descargar nuevamente

```plaintext
$ yarn clean
```

- Compilar el ccódigo

```plaintext
$ yarn build
```
### Subir al servidor los archivos estáticos

Para automatizar la carga de los archivos estáticos al repositorio gitlab se requiere almacenar las credenciales en la computadora local.
 
Los siguientes comandos se puede utilizar en un ambiente de Linux.

```plaintext
# Cache por una hora
git config --global credential.helper "cache --timeout=3600"

# Cache por un dia
git config --global credential.helper "cache --timeout=86400"

# Cache por una semana
git config --global credential.helper "cache --timeout=604800"
```
#### Comando la subir los archivos estáticos al Gitlab

```plaintext
$ yarn deploy:dev
$ yarn deploy:test
$ yarn deploy:prod

```
#### Ramas utilizadas para desplegar de acuerdo al entorno

- static_dev
- static_test
- static_prod

### Actualizar la rutas de las nuevas librerías JavaScript

 Existen dos archivos donde se debe actualizar estas librerías en la raíz de la aplicación de acuerdo al entorno

 - importmap.stg.json (dev y test)
 - importmap.prod.json (producción)

## DevOps
Para desplegar el proyecto compilado a cualquiera de los tres entornos (dev, test, prod) que en adelante se le llamará **env**.
### Descargar Repositorio
Recuerde: el parámetro **env** debe ser reemplazado por dev, test o prod; según entorno de despliegue.
```sh
> git clone -b env https://git.msp.gob.ec/microservicios/proyectos/frontend/app_inventario_despacho.git
```
### Activar permisos ejecución de bash scripts
```sh
> cd app_inventario_despacho
> for dir in ./scripts/ ./packages/app-root/scripts/ ./packages/import-maps/scripts/ ./packages/shared/scripts/ ./packages/terminal/scripts/; do chmod +x "$dir"*.sh; done
```
### Instalar dependencias
```sh
> yarn install
```
### Compilar objetos
Recuerde: el parámetro **env** debe ser reemplazado por dev, test o prod; según entorno de despliegue.
```sh
> yarn codegen
> yarn build:shared
> yarn build:env
```
### Deploy
```sh
> yarn deploy:env
```
