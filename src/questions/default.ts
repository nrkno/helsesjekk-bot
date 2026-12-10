import { Question, QuestionType } from '../safe-types'

export function defaultQuestions(): Question[] {
    return [
        {
            questionId: crypto.randomUUID(),
            question: 'Stress',
            answers: {
                HIGH: 'Jeg har nok tid til å løse oppgavene mine',
                MID: 'Litt sånn midt i mellom',
                LOW: 'Jeg har alt for mye å gjøre',
            },
            type: QuestionType.TEAM_HEALTH,
        },
        {
            questionId: crypto.randomUUID(),
            question: 'Tilbakemeldinger',
            answers: {
                HIGH: 'Vi gir hverandre positive og konstruktive tilbakemeldinger',
                MID: 'Litt sånn midt i mellom',
                LOW: 'Vi vet ikke hvordan vi skal gi hverandre tilbakemeldinger på en konstruktiv måte',
            },
            type: QuestionType.TEAM_HEALTH,
        },
        {
            questionId: crypto.randomUUID(),
            question: 'Samarbeid',
            answers: {
                HIGH: 'Vi samarbeider godt internt i teamet',
                MID: 'Litt sånn midt i mellom',
                LOW: 'Vi inkluderer ikke hverandre nok internt i teamet',
            },
            type: QuestionType.TEAM_HEALTH,
        },
        {
            questionId: crypto.randomUUID(),
            question: 'Støtte',
            answers: {
                HIGH: 'Vi på teamet får den hjelpen vi trenger fra andre team og avdelinger rundt oss',
                MID: 'Litt sånn midt i mellom',
                LOW: 'Vi på teamet får ikke den hjelpen vi trenger fra andre team og avdelinger rundt oss',
            },
            type: QuestionType.SPEED,
        },
        {
            questionId: crypto.randomUUID(),
            question: 'Fart',
            answers: {
                HIGH: 'Vi får gjort ting raskt',
                MID: 'Litt sånn midt i mellom',
                LOW: 'Ting stopper opp hele tiden',
            },
            type: QuestionType.SPEED,
        },
        {
            questionId: crypto.randomUUID(),
            question: 'Oppdrag',
            answers: {
                HIGH: 'Vi vet akkurat hvorfor vi er her',
                MID: 'Litt sånn midt i mellom',
                LOW: 'Jeg vet ikke hvor vi skal, oppdraget er lite tydelig',
            },
            type: QuestionType.SPEED,
        },
    ]
}
