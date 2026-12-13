import { createRequire } from 'module';
import { describe, it, expect, beforeAll } from 'vitest';
import { usuarios, auth, db } from './ayuda.js';
import { POST } from '../app/api/eventos/route.js';

const requerir = createRequire(import.meta.url);
const ev = () => requerir('../lib/eventos.cjs');

const ids = {};
beforeAll(async () => {
  for (const rol of ['admin', 'editor', 'consulta']) {
    ids[rol] = await usuarios().crearUsuario({ usuario: `${rol}-ev`, nombre: `Persona ${rol}`, rol });
  }
});

async function peticion(rol, cuerpo) {
  const token = rol ? await auth().crearTokenSesion({ id: ids[rol], nombre: `Persona ${rol}`, rol }) : null;
  return { url: 'http://localhost/api/eventos', cookies: { get: () => (token ? { value: token } : undefined) }, json: async () => cuerpo };
}

describe('lista de eventos', () => {
  it('70. un evento nuevo empieza activo; sin nombre no se crea; el más nuevo sale arriba', async () => {
    const a = await ev().crearEvento('Larp de otoño');
    expect(a).toMatchObject({ nombre: 'Larp de otoño', estado: 'activo' });
    await db().query("UPDATE eventos SET creado = now() - interval '1 day' WHERE id = $1", [a.id]);
    await ev().crearEvento('  Feria   medieval ');
    await expect(ev().crearEvento('  ')).rejects.toThrow('Falta el nombre');
    expect((await ev().listarEventos()).map(e => e.nombre)).toEqual(['Feria medieval', 'Larp de otoño']);
  });

  it('71. el nombre se cambia y no puede quedar vacío', async () => {
    const [feria] = await ev().listarEventos();
    await ev().renombrarEvento(feria.id, 'Feria de Cuenca');
    expect((await ev().listarEventos())[0].nombre).toBe('Feria de Cuenca');
    await expect(ev().renombrarEvento(feria.id, ' ')).rejects.toThrow('Falta el nombre');
  });

  it('72. el estado pasa de activo a antiguo y vuelve; no admite otros', async () => {
    const [feria] = await ev().listarEventos();
    await ev().cambiarEstado(feria.id, 'antiguo');
    expect((await ev().listarEventos())[0].estado).toBe('antiguo');
    await ev().cambiarEstado(feria.id, 'activo');
    expect((await ev().listarEventos())[0].estado).toBe('activo');
    await expect(ev().cambiarEstado(feria.id, 'cerrado')).rejects.toThrow();
  });

  it('73. las zonas se crean, se renombran y se quitan, cada una en su evento', async () => {
    const [feria, larp] = await ev().listarEventos();
    const taberna = await ev().crearZona(feria.id, 'Taberna');
    await ev().crearZona(larp.id, 'Campamento');
    await ev().renombrarZona(taberna.id, ' Taberna  del puerto ');
    let lista = await ev().listarEventos();
    expect(lista[0].zonas.map(z => z.nombre)).toEqual(['Taberna del puerto']);
    expect(lista[1].zonas.map(z => z.nombre)).toEqual(['Campamento']);
    await expect(ev().crearZona(feria.id, ' ')).rejects.toThrow('Falta el nombre');
    await ev().quitarZona(taberna.id);
    lista = await ev().listarEventos();
    expect(lista[0].zonas).toEqual([]);
  });

  it('74. borrar lo manda a la papelera con sus zonas; recuperar lo devuelve tal cual', async () => {
    const [, larp] = await ev().listarEventos();
    await ev().borrarEvento(larp.id);
    expect((await ev().listarEventos()).map(e => e.nombre)).toEqual(['Feria de Cuenca']);
    expect((await ev().eventosBorrados()).map(e => e.nombre)).toEqual(['Larp de otoño']);
    await ev().recuperarEvento(larp.id);
    const vuelto = (await ev().listarEventos()).find(e => e.id === larp.id);
    expect(vuelto.zonas.map(z => z.nombre)).toEqual(['Campamento']);
    expect(await ev().eventosBorrados()).toEqual([]);
  });

  it('75. en la papelera solo salen los borrados de los últimos 30 días', async () => {
    const viejo = await ev().crearEvento('Viejo');
    await db().query("UPDATE eventos SET borrado = now() - interval '31 days' WHERE id = $1", [viejo.id]);
    expect((await ev().eventosBorrados()).map(e => e.nombre)).not.toContain('Viejo');
  });
});

describe('permisos de la lista de eventos', () => {
  it('76. solo administración crea, renombra, cambia estado, borra y toca zonas', async () => {
    const [feria] = await ev().listarEventos();
    const acciones = [
      { accion: 'crearEvento', nombre: 'X' },
      { accion: 'renombrarEvento', id: feria.id, nombre: 'X' },
      { accion: 'estado', id: feria.id, estado: 'antiguo' },
      { accion: 'borrarEvento', id: feria.id },
      { accion: 'crearZona', eventoId: feria.id, nombre: 'X' },
    ];
    for (const cuerpo of acciones) {
      expect((await POST(await peticion('editor', cuerpo))).status).toBe(403);
      expect((await POST(await peticion('consulta', cuerpo))).status).toBe(403);
      expect((await POST(await peticion(null, cuerpo))).status).toBe(403);
    }
    expect((await ev().listarEventos())[0]).toMatchObject({ nombre: 'Feria de Cuenca', estado: 'activo', zonas: [] });
    expect((await POST(await peticion('admin', { accion: 'crearZona', eventoId: feria.id, nombre: 'Escenario' }))).status).toBe(200);
  });
});
