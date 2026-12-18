/**
 * NRK: There is no leader election sidecar outside of nais, so we run a single replica that is always the leader.
 */
export async function isLeader(): Promise<boolean> {
    return true
}
