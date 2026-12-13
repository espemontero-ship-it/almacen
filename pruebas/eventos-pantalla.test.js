import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import ListaEventos from '../app/eventos/ListaEventos.js';
import PantallaEvento from '../app/eventos/[id]/PantallaEvento.js';
import Escritorio from '../app/components/Escritorio.js';
import CabeceraMovil from '../app/components/CabeceraMovil.js';
import { FILAS, redDeMentira } from './ayuda-pantalla.js';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));
beforeEach(() => refresh.mockClear());
afterEach(() => vi.unstubAllGlobals());

const EVENTOS = [
  { id: 1, nombre: 'Feria de Cuenca', estado: 'activo', zonas: [{ id: 11, nombre: 'Taberna' }, { id: 12, nombre: 'Escenario' }] },
  { id: 2, nombre: 'Larp de otoño', estado: 'antiguo', zonas: [] },
  { id: 3, nombre: 'Larp de primavera', estado: 'activo', zonas: [] },
];
const BORRADOS = [{ id: 9, nombre: 'Prueba vieja' }];
const nombres = c => [...c.querySelectorAll('.ev-lista:not(.ev-borrados .ev-lista) > .ev-fila .ev-nombre')].map(n => n.textContent);

describe('lista de eventos', () => {
  it('100. empieza enseñando los activos; el filtro cambia a antiguos o todos', () => {
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin={false} />);
    expect(nombres(container)).toEqual(['Feria de Cuenca', 'Larp de primavera']);
    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'antiguo' } });
    expect(nombres(container)).toEqual(['Larp de otoño']);
    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'todos' } });
    expect(nombres(container)).toHaveLength(3);
  });

  it('101. buscar por nombre, sin importar mayúsculas', () => {
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin={false} />);
    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'todos' } });
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'LARP' } });
    expect(nombres(container)).toEqual(['Larp de otoño', 'Larp de primavera']);
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'nada' } });
    expect(container.textContent).toContain('No hay eventos.');
  });

  it('102. el nombre de cada evento lleva a su pantalla, como en Cajas', () => {
    render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin={false} />);
    expect(screen.getByRole('link', { name: 'Feria de Cuenca' }).getAttribute('href')).toBe('/eventos/1');
    expect(screen.queryByText('Taberna')).toBe(null);
  });

  it('103. quien no es de administración no ve botones', () => {
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={BORRADOS} idioma="es" esAdmin={false} />);
    expect(screen.queryByText('+ Crear evento')).toBe(null);
    expect(screen.queryByRole('button', { name: 'Borrar' })).toBe(null);
    expect(screen.queryByText('Borrados (últimos 30 días)')).toBe(null);
    expect(container.querySelector('.ev-fila').textContent).toContain('Activo');
  });

  it('104. administración crea un evento: + Crear evento abre una ventana con el nombre', async () => {
    const red = redDeMentira();
    render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin />);
    fireEvent.click(screen.getByRole('button', { name: '+ Crear evento' }));
    fireEvent.change(screen.getByLabelText('Nombre del evento'), { target: { value: 'Larp de verano' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear' }));
    await waitFor(() => expect(red).toHaveLength(1));
    expect(red[0].cuerpo).toEqual({ accion: 'crearEvento', nombre: 'Larp de verano' });
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it('106. cambia el estado con el desplegable, como el llenado en Cajas', async () => {
    const red = redDeMentira();
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin />);
    const fila = container.querySelector('.ev-tabla > .ev-fila');
    expect(within(fila).getByLabelText('Estado').value).toBe('activo');
    fireEvent.change(within(fila).getByLabelText('Estado'), { target: { value: 'antiguo' } });
    await waitFor(() => expect(red).toHaveLength(1));
    expect(red[0].cuerpo).toEqual({ accion: 'estado', id: 1, estado: 'antiguo' });
  });

  it('107. Borrar pide confirmación; con "No" no borra; con "Sí, borrar" sí', async () => {
    const red = redDeMentira();
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin />);
    const fila = container.querySelector('.ev-tabla > .ev-fila');
    fireEvent.click(within(fila).getByRole('button', { name: 'Borrar' }));
    expect(screen.getByText('¿Borrar «Feria de Cuenca»? Se podrá recuperar durante 30 días.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(red).toHaveLength(0);
    fireEvent.click(within(fila).getByRole('button', { name: 'Borrar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, borrar' }));
    await waitFor(() => expect(red).toHaveLength(1));
    expect(red[0].cuerpo).toEqual({ accion: 'borrarEvento', id: 1 });
  });

  it('109. los borrados salen al final con Recuperar', async () => {
    const red = redDeMentira();
    render(<ListaEventos eventos={EVENTOS} borrados={BORRADOS} idioma="es" esAdmin />);
    expect(screen.getByText('Borrados (últimos 30 días)')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Recuperar' }));
    await waitFor(() => expect(red).toHaveLength(1));
    expect(red[0].cuerpo).toEqual({ accion: 'recuperarEvento', id: 9 });
  });

  it('112. es una tabla Evento · Estado; al tocar un título ordena, y otra vez al revés', () => {
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin={false} />);
    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'todos' } });
    fireEvent.click(screen.getByRole('button', { name: 'Evento' }));
    expect(nombres(container)).toEqual(['Feria de Cuenca', 'Larp de otoño', 'Larp de primavera']);
    fireEvent.click(screen.getByRole('button', { name: /Evento/ }));
    expect(nombres(container)).toEqual(['Larp de primavera', 'Larp de otoño', 'Feria de Cuenca']);
    fireEvent.click(screen.getByRole('button', { name: 'Estado' }));
    expect(nombres(container)[2]).toBe('Larp de otoño');
  });
});

describe('entrada a Eventos', () => {
  it('110. está en el Menú del móvil, junto a Cajas, y lleva a la lista de eventos', () => {
    const t = { titulo: 'Almacén', personas: 'Personas', salir: 'Salir', entrar: 'Entrar', cajas: 'Cajas' };
    render(<CabeceraMovil idioma="es" textos={t} puedeEditar={false} esAdmin={false} haySesion={false} />);
    fireEvent.click(screen.getByRole('button', { name: /Menú/ }));
    const enlaces = screen.getAllByRole('link').map(a => a.textContent);
    expect(enlaces.indexOf('Eventos')).toBe(enlaces.indexOf('Cajas') + 1);
    expect(screen.getByRole('link', { name: 'Eventos' }).getAttribute('href')).toBe('/eventos');
  });

  it('111. no hay ningún botón de Eventos en la fila de filtros del inicio', () => {
    render(<Escritorio filas={FILAS} idioma="es" conAcciones />);
    expect(screen.queryByRole('link', { name: 'Eventos' })).toBe(null);
  });
});

describe('pantalla de un evento (copiada de la de una caja)', () => {
  const FERIA = EVENTOS[0];
  it('113. arriba el nombre, Activo / Antiguo, Añadir zona y Borrar evento; debajo la tabla de zonas', () => {
    render(<PantallaEvento evento={FERIA} idioma="es" esAdmin />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Feria de Cuenca');
    expect(screen.getByLabelText('Estado').value).toBe('activo');
    expect(screen.getByRole('button', { name: 'Añadir zona' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Borrar evento' })).toBeTruthy();
    expect(screen.getAllByText('Taberna').length).toBeGreaterThan(0);
  });

  it('114. quien no es de administración solo ve: sin ✎, sin ✕ ni botones', () => {
    render(<PantallaEvento evento={FERIA} idioma="es" esAdmin={false} />);
    expect(screen.queryByRole('button', { name: 'Añadir zona' })).toBe(null);
    expect(screen.queryByRole('button', { name: 'Borrar evento' })).toBe(null);
    expect(screen.queryByRole('button', { name: 'Cambiar el nombre' })).toBe(null);
    expect(screen.queryByRole('button', { name: /Quitar/ })).toBe(null);
    expect(screen.getByText('Activo')).toBeTruthy();
  });

  it('115. añadir zona, cambiar nombres con ✎ y quitar una zona con confirmación', async () => {
    const red = redDeMentira();
    render(<PantallaEvento evento={FERIA} idioma="es" esAdmin />);
    fireEvent.click(screen.getByRole('button', { name: 'Añadir zona' }));
    fireEvent.change(screen.getByLabelText('Nombre de la zona'), { target: { value: 'Campamento' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(red).toHaveLength(1));
    expect(red[0].cuerpo).toEqual({ accion: 'crearZona', eventoId: 1, nombre: 'Campamento' });
    fireEvent.click(screen.getAllByRole('button', { name: 'Cambiar el nombre de Taberna' })[0]);
    fireEvent.change(screen.getByLabelText('Nombre de la zona'), { target: { value: 'Taberna grande' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(red).toHaveLength(2));
    expect(red[1].cuerpo).toEqual({ accion: 'renombrarZona', id: 11, nombre: 'Taberna grande' });
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar el nombre' }));
    fireEvent.change(screen.getByLabelText('Nombre del evento'), { target: { value: 'Feria de Toledo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(red).toHaveLength(3));
    expect(red[2].cuerpo).toEqual({ accion: 'renombrarEvento', id: 1, nombre: 'Feria de Toledo' });
    fireEvent.click(screen.getAllByRole('button', { name: 'Quitar: Escenario' })[0]);
    expect(screen.getByText('¿Quitar la zona «Escenario»?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sí' }));
    await waitFor(() => expect(red).toHaveLength(4));
    expect(red[3].cuerpo).toEqual({ accion: 'quitarZona', id: 12 });
  });

  it('116. sin zonas dice "Sin zonas."', () => {
    render(<PantallaEvento evento={EVENTOS[2]} idioma="es" esAdmin />);
    expect(screen.getByText('Sin zonas.')).toBeTruthy();
  });
});
