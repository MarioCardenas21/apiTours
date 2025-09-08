import { Injectable } from '@nestjs/common';
import {
  Ability,
  AbilityBuilder,
  AbilityClass,
  ExtractSubjectType,
} from '@casl/ability';

// Usa tus propios tipos si ya los tienes definidos:
type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete';
type Subjects = 'all'; // o tus entidades: InferSubjects<typeof Product | typeof User> | 'all'

export type AppAbility = Ability<[Actions, Subjects]>;

@Injectable()
export class CaslAbilityFactory {
  // ...si ya tienes createForUser, déjalo; no lo borres

  /**
   * Construye habilidades en base a la lista de roles.
   * Ajusta las reglas can/cannot según tu negocio.
   */
  createForRoles(roles: string[] = []): AppAbility {
    const { can, /* cannot, */ build } = new AbilityBuilder<AppAbility>(
      Ability as AbilityClass<AppAbility>,
    );

    if (roles.includes('admin')) {
      can('manage', 'all'); // admin todo
    } else if (roles.includes('seller')) {
      can('read', 'all');
      // can(['create', 'update'], 'Product');  // si defines Subjects con Product
      // cannot('delete', 'Product');
    } else {
      // viewer/usuario básico
      can('read', 'all');
    }

    return build({
      detectSubjectType: (subject) =>
        (subject as any)?.constructor as ExtractSubjectType<Subjects>,
    });
  }
}
