import { useEffect } from 'react';

import type { EntityRef } from '@/database/types';
import { useUser } from '@/store/user';

/** Records a visit (recently viewed + Academy discovery) once per mount. */
export function useEntityVisit(ref: EntityRef | null) {
  const visit = useUser((s) => s.visit);
  const kind = ref?.kind;
  const id = ref?.id;
  useEffect(() => {
    if (kind && id) visit({ kind, id });
  }, [kind, id, visit]);
}
