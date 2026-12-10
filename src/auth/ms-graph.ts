import { isLocal } from '../utils/env'

import { getUsersGroups } from './authentication'
import { fakeMembersOfResponse } from './fake-members-of-response'

/**
 * NRK: The SSO proxy only forwards the users group ids, and we have no token to query MS Graph with, so group names
 * and descriptions are not available yet. Looking them up requires an Entra ID app registration with Graph access.
 */
export async function getMembersOf(): Promise<
    GroupsResponse | { error: string; status?: number; statusText?: string }
> {
    if (isLocal) {
        return fakeMembersOfResponse
    }

    const groups = await getUsersGroups()

    return {
        value: groups.map((id) => ({ id, displayName: null })),
    }
}

export async function getGroup(
    groupId: string,
): Promise<Group | { error: string; status?: number; statusText?: string }> {
    if (isLocal) {
        return fakeMembersOfResponse.value[1]
    }

    return { error: `Gruppenavn er ikke tilgjengelig ennå, bruk gruppe-id ${groupId}` }
}

type Group = {
    id: string
    displayName: string | null
    description?: string
}

type GroupsResponse = {
    value: Group[]
}
