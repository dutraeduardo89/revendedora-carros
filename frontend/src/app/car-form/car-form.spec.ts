import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { CarFormComponent } from './car-form';
import { ApiService } from '../services/api';
import { REGRAS_PADRAO } from '../domain/vehicle-rules';

function configurar(params: Record<string, string>, carro?: any) {
  return TestBed.configureTestingModule({
    imports: [CarFormComponent],
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(params) } } },
      {
        provide: ApiService,
        useValue: {
          getAuxiliares: () => of([]),
          getRegras: () => of(REGRAS_PADRAO),
          getCarro: () => of(carro),
        },
      },
    ],
  }).compileComponents();
}

describe('CarFormComponent', () => {
  beforeEach(async () => {
    await configurar({});
  });

  it('não envia o formulário vazio', () => {
    const fixture = TestBed.createComponent(CarFormComponent);
    const componente = fixture.componentInstance;
    componente.regras = REGRAS_PADRAO;
    componente.salvar();
    expect(componente.erros['placa']).toBeTruthy();
    expect(componente.erros['ano_fabricacao']).toBeTruthy();
    expect(componente.erros['quilometragem']).toBeTruthy();
    expect(componente.salvando).toBe(false);
  });
});

describe('CarFormComponent com veículo vendido', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await configurar({ id: '7' }, { id_carro: 7, placa: 'ABC1D23', situacao: 'V', ano_fabricacao: 2020 });
  });

  it('bloqueia a edição e não salva', () => {
    const fixture = TestBed.createComponent(CarFormComponent);
    const componente = fixture.componentInstance;
    fixture.detectChanges();
    expect(componente.bloqueado).toBe(true);
    expect(componente.carregando).toBe(false);
    componente.regras = REGRAS_PADRAO;
    componente.salvar();
    expect(componente.erros).toEqual({});
  });
});
