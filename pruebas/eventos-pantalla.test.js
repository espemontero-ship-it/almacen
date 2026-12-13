import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import ListaEventos from '../app/eventos/ListaEventos.js';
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

  it('102. al desplegar un evento salen sus zonas', () => {
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin={false} />);
    expect(container.querySelector('.ev-zonas')).toBe(null);
    fireEvent.click(screen.getByRole('button', { name: 'Ver zonas de Feria de Cuenca' }));
    expect([...container.querySelectorAll('.ev-zona-nombre')].map(z => z.textContent)).toEqual(['Taberna', 'Escenario']);
    fireEvent.click(screen.getByRole('button', { name: 'Ver zonas de Larp de primavera' }));
    expect(container.textContent).toContain('Sin zonas');
  });

  it('103. quien no es de administración no ve botones ni puede cambiar nombres', () => {
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={BORRADOS} idioma="es" esAdmin={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver zonas de Feria de Cuenca' }));
    expect(screen.queryByText('+ Crear evento')).toBe(null);
    expect(screen.queryByRole('button', { name: 'Borrar' })).toBe(null);
    expect(screen.queryByRole('button', { name: 'Quitar' })).toBe(null);
    expect(screen.queryByText('+ Zona')).toBe(null);
    expect(screen.queryByText('Borrados (últimos 30 días)')).toBe(null);
    expect(container.querySelector('.ev-fila').textContent).toContain('Activo');
    fireEvent.doubleClick(screen.getByText('Feria de Cuenca'));
    expect(container.querySelector('.nombre-editando')).toBe(null);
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

  it('105. cambia el nombre con doble clic y Enter; con Esc no cambia nada', async () => {
    const red = redDeMentira();
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin />);
    fireEvent.doubleClick(screen.getByText('Feria de Cuenca'));
    const caja = container.querySelector('.nombre-editando');
    caja.textContent = 'Feria de Toledo';
    fireEvent.keyDown(caja, { key: 'Enter' });
    await waitFor(() => expect(red).toHaveLength(1));
    expect(red[0].cuerpo).toEqual({ accion: 'renombrarEvento', id: 1, nombre: 'Feria de Toledo' });
    fireEvent.doubleClick(screen.getByText('Larp de primavera'));
    fireEvent.keyDown(container.querySelector('.nombre-editando'), { key: 'Escape' });
    expect(red).toHaveLength(1);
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

  it('108. zonas: añadir, renombrar con doble clic y quitar', async () => {
    const red = redDeMentira();
    const { container } = render(<ListaEventos eventos={EVENTOS} borrados={[]} idioma="es" esAdmin />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver zonas de Feria de Cuenca' }));
    fireEvent.change(screen.getByLabelText('Nueva zona'), { target: { value: 'Campamento' } });
    fireEvent.click(screen.getByRole('button', { name: '+ Zona' }));
    await waitFor(() => expect(red).toHaveLength(1));
    expect(red[0].cuerpo).toEqual({ accion: 'crearZona', eventoId: 1, nombre: 'Campamento' });
    fireEvent.doubleClick(screen.getByText('Taberna'));
    const caja = container.querySelector('.ev-zona .nombre-editando');
    caja.textContent = 'Taberna grande';
    fireEvent.blur(caja);
    await waitFor(() => expect(red).toHaveLength(2));
    expect(red[1].cuerpo).toEqual({ accion: 'renombrarZona', id: 11, nombre: 'Taberna grande' });
    fireEvent.click(screen.getAllByRole('button', { name: 'Quitar' })[1]);
    await waitFor(() => expect(red).toHaveLength(3));
    expect(red[2].cuerpo).toEqual({ accion: 'quitarZona', id: 12 });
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
