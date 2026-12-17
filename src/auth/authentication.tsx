import { logger } from '@navikt/next-logger'
import { headers } from 'next/headers'

import { isLocal } from '../utils/env'
import { raise } from '../utils/ts-utils'

import { fakeMembersOfResponse } from './fake-members-of-response'

/**
 * NRK: Authentication is handled by the SSO proxy in front of the ingress. It forwards the logged in user's email
 * and Entra ID group ids as headers, so the app never sees a token.
 *
 * This is only safe as long as the app is not reachable without going through the SSO proxy, since the headers
 * are trusted as-is.
 */
type ForwardedUser = {
    name: string
    email: string
    groups: string[]
}

async function getForwardedUser(): Promise<ForwardedUser | null> {
    if (isLocal) {
        return {
            name: 'Fake Fakesen',
            email: 'fake.fakesen@nrk.no',
            groups: fakeMembersOfResponse.value.map((group) => group.id),
        }
    }

    const requestHeaders = await headers()
    // NRK: The cluster SSO (auth.nrk.no) sends X-Auth-Request-*. The old eno proxy sent X-Forwarded-*.
    // The SSO proxy has been seen forwarding the same email twice, comma separated
    const email = (requestHeaders.get('x-auth-request-email') ?? requestHeaders.get('x-forwarded-email'))
        ?.split(',')[0]
        .trim()
    if (!email) return null

    const groups = (requestHeaders.get('x-auth-request-groups') ?? requestHeaders.get('x-forwarded-groups') ?? '')
        .split(',')
        .map((group) => group.trim())
        .filter((group) => group.length > 0)

    return {
        name: email.split('@')[0].replaceAll('.', ' '),
        email,
        groups,
    }
}

/**
 * NRK: Login is enforced by the SSO proxy, so there is no token to validate. Kept with the upstream name to keep the
 * call sites identical to upstream.
 */
export async function validateWonderwallToken(redirectPath: string): Promise<void> {
    if (isLocal) {
        logger.warn('Is running locally, skipping RSC auth')
        return
    }

    if ((await getForwardedUser()) == null) {
        logger.error(new Error(`No forwarded user on ${redirectPath}, is the SSO proxy configured on the ingress?`))
    }
}

export async function getUser(): Promise<{
    name: string
    email: string
}> {
    const user = (await getForwardedUser()) ?? raise(new Error('Tried to get user, but forwarded headers are missing'))

    return {
        name: user.name,
        email: user.email,
    }
}

export async function getUsersGroups(): Promise<string[]> {
    const user =
        (await getForwardedUser()) ?? raise(new Error('Tried to get groups, but forwarded headers are missing'))

    return user.groups
}

export async function isUserLoggedIn(): Promise<boolean> {
    return (await getForwardedUser()) != null
}

export async function userHasAdGroup(groupId: string | null): Promise<boolean> {
    if (!groupId) return false

    const user = await getForwardedUser()

    return user?.groups.includes(groupId) ?? false
}
