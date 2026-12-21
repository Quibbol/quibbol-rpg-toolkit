// Fuente de assets/js/json-formats.js. Editar en src/shared y ejecutar pnpm compile.
type JsonRecord = Record<string, unknown>;
interface FileDescriptor {
  module: string;
  system: string;
  entity: string;
  schemaVersion?: number;
}
interface FileMetadata extends FileDescriptor {
  application: string;
  formatVersion: number;
  schemaVersion: number;
  exportedAt?: string;
}
interface ImportedDocument {
  descriptor: FileMetadata;
  data: JsonRecord;
  legacy: boolean;
}

(function(global){
  'use strict';

  const APPLICATION_ID='quibbol-rpg-toolkit';
  const METADATA_KEY='_quibbolRpgToolkit';
  const LEGACY_APPLICATION_IDS=new Set(['archivo-de-rol']);
  const LEGACY_METADATA_KEYS=['_archivoRol'];
  const FORMAT_VERSION=1;

  class ArchivoRolJSONError extends Error{
    constructor(readonly code: string, message: string, readonly details: JsonRecord = {}){
      super(message);
      this.name='ArchivoRolJSONError';
    }
  }

  function isObject(value: unknown): value is JsonRecord{
    return value!==null&&typeof value==='object'&&!Array.isArray(value);
  }

  function legacyDescriptor(document: JsonRecord): FileMetadata | null{
    if(Array.isArray(document?.characters)){
      return {
        application:APPLICATION_ID,
        formatVersion:0,
        module:'character-sheet',
        system:'dnd-5e-2024',
        entity:'character',
        schemaVersion:0
      };
    }

    const possibleWorld=document?.world??document?.state??document;
    if(
      isObject(document?._worldFile)||
      typeof document?.worldId==='string'||
      (
        isObject(possibleWorld)&&
        isObject(possibleWorld.settings)&&
        typeof possibleWorld.settings.worldName==='string'
      )
    ){
      return {
        application:APPLICATION_ID,
        formatVersion:0,
        module:'worldbuilding',
        system:'agnostic',
        entity:'world',
        schemaVersion:0
      };
    }

    return null;
  }

  function normalizeDescriptor(source: JsonRecord): FileMetadata{
    return {
      application:String(source?.application||''),
      formatVersion:Number(source?.formatVersion)||0,
      module:String(source?.module||''),
      system:String(source?.system||''),
      entity:String(source?.entity||''),
      schemaVersion:Number(source?.schemaVersion)||0,
      exportedAt:source?.exportedAt?String(source.exportedAt):''
    };
  }

  function inspect(document: unknown): ImportedDocument{
    if(!isObject(document)){
      throw new ArchivoRolJSONError('INVALID_DOCUMENT','El contenido JSON debe ser un objeto.');
    }

    const metadataSource=isObject(document[METADATA_KEY])
      ?document[METADATA_KEY]
      :LEGACY_METADATA_KEYS.map(key=>document[key]).find(isObject);
    if(metadataSource){
      const descriptor=normalizeDescriptor(metadataSource);
      if(
        descriptor.application&&
        descriptor.application!==APPLICATION_ID&&
        !LEGACY_APPLICATION_IDS.has(descriptor.application)
      ){
        throw new ArchivoRolJSONError(
          'INCOMPATIBLE_APPLICATION',
          'El archivo pertenece a otra aplicación.',
          {actual:descriptor.application}
        );
      }
      if(descriptor.formatVersion>FORMAT_VERSION){
        throw new ArchivoRolJSONError(
          'UNSUPPORTED_FORMAT_VERSION',
          'El archivo utiliza una versión de formato más reciente.',
          {actual:descriptor.formatVersion,supported:FORMAT_VERSION}
        );
      }
      return {
        descriptor,
        data:isObject(document.data)?document.data:document,
        legacy:false
      };
    }

    const descriptor=legacyDescriptor(document);
    if(!descriptor){
      throw new ArchivoRolJSONError('UNKNOWN_DOCUMENT','No se reconoce el tipo de archivo JSON.');
    }
    return {
      descriptor,
      data:document,
      legacy:true
    };
  }

  function read(document: unknown,expected?: Partial<FileDescriptor>){
    const result=inspect(document);
    const descriptor=result.descriptor;
    for(const field of ['module','system','entity'] as const){
      const wanted=String(expected?.[field]||'');
      const actual=String(descriptor[field]||'');
      if(wanted&&actual&&wanted!==actual){
        throw new ArchivoRolJSONError(
          'INCOMPATIBLE_DOCUMENT',
          'El archivo no corresponde a esta herramienta.',
          {field,expected:wanted,actual,descriptor}
        );
      }
    }
    return result;
  }

  function tag<T extends object>(payload: T,descriptor: FileDescriptor){
    if(!isObject(payload)){
      throw new ArchivoRolJSONError('INVALID_PAYLOAD','Los datos exportados deben ser un objeto.');
    }
    const metadata={
      application:APPLICATION_ID,
      formatVersion:FORMAT_VERSION,
      module:String(descriptor?.module||''),
      system:String(descriptor?.system||''),
      entity:String(descriptor?.entity||''),
      schemaVersion:Number(descriptor?.schemaVersion)||1,
      exportedAt:new Date().toISOString()
    };
    return {...payload,[METADATA_KEY]:metadata};
  }

  function describe(descriptor?: Partial<FileDescriptor>){
    const system=descriptor?.system==='agnostic'
      ?'herramienta de worldbuilding'
      :descriptor?.system||'sistema desconocido';
    const entity=descriptor?.entity||'datos';
    return entity+' · '+system;
  }


  const api=Object.freeze({
    APPLICATION_ID,
    METADATA_KEY,
    FORMAT_VERSION,
    Error:ArchivoRolJSONError,
    inspect,
    read,
    tag,
    describe
  });
  Object.assign(global, {ArchivoRolJSON: api});
})(window);
