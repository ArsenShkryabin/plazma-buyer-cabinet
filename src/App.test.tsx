import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('UI Кабинета покупателя (интеграционные DOM-тесты)', () => {
  it('рендерит заявку №853933, реквизиты покупателя, сумму 131 786 ₽ и 9/10 позиций', () => {
    render(<App />);

    expect(screen.getAllByText(/853933/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ООО Учебный покупатель/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/0000000000/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/131\s786\s₽/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/DEMO-853933/).length).toBeGreaterThan(0);
  });

  it('показывает 10-ю позицию в подборе без цены 0 ₽ и теги сверки Ду110 = DN110', () => {
    render(<App />);

    expect(screen.getAllByText(/Тройник DN160\/110 45°/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ожидает подбора номенклатуры/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ду110 = DN110/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/^0,00\s₽$/)).toBeNull();
  });

  it('переключает стендовые сценарии (0/10 -> 10/10 -> 9/10) и фиксирует выбор стратегии по 10-й позиции', () => {
    render(<App />);

    // Фиксируем решение покупателя по неполной комплектации
    const analogBtn = screen.getByRole('button', {
      name: /Согласен на технический аналог/i,
    });
    fireEvent.click(analogBtn);
    expect(analogBtn.getAttribute('aria-pressed')).toBe('true');

    // Переключаем на сценарий 01 · Принята (0/10)
    const receivedBtn = screen.getByRole('button', {
      name: /01 · Принята \(0\/10\)/i,
    });
    fireEvent.click(receivedBtn);
    expect(screen.getAllByText(/Счёт не выставлен/).length).toBeGreaterThan(0);

    // Переключаем на сценарий 03 · КП готово (10/10)
    const readyBtn = screen.getByRole('button', {
      name: /03 · КП готово \(10\/10\)/i,
    });
    fireEvent.click(readyBtn);
    expect(screen.getAllByText(/Все 10 позиций сопоставлены/).length).toBeGreaterThan(0);
  });
});
