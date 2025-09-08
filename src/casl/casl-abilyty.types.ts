// src/casl/casl-ability.types.ts
import { MongoQuery, PureAbility } from '@casl/ability';

export type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';

// Agrega aquí todos los sujetos (recursos) que vas a proteger con CASL.
// Usa el mismo nombre de tus entidades/controladores (en singular o plural, pero consistente).
export type Subjects = 'Tour' | 'User' | 'all';

// AppAbility tipado para CASL con consultas tipo Mongo (si usas condiciones)
export type AppAbility = PureAbility<[Actions, Subjects], MongoQuery>;
