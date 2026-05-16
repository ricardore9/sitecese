export interface Sermon {
    id: string;
    title: string;
    preacher: string;
    date: string;
    youtubeId: string;
    thumbnail?: string;
}

export const sermons: Sermon[] = [
    {
        id: "1",
        title: "Não Despreze os Pequenos Começos",
        preacher: "Pr. Daniel Filho",
        date: "2024-02-14", // Current date as placeholder for "featured"
        youtubeId: "qw6g5IQ2oAE",
        thumbnail: "https://img.youtube.com/vi/qw6g5IQ2oAE/maxresdefault.jpg"
    },
    {
        id: "2",
        title: "A Grande Tribulação",
        preacher: "Pr. Eduardo Cicote",
        date: "2024-02-11",
        youtubeId: "ZOPZ52uza0U",
        thumbnail: "https://img.youtube.com/vi/ZOPZ52uza0U/maxresdefault.jpg"
    },
    {
        id: "3",
        title: "Culto de Batismo e Ceia",
        preacher: "Igreja CESE",
        date: "2024-02-04",
        youtubeId: "HosE5HeZFSA",
        thumbnail: "https://img.youtube.com/vi/HosE5HeZFSA/maxresdefault.jpg"
    },
    {
        id: "4",
        title: "Culto Online",
        preacher: "Igreja CESE",
        date: "2021-02-01",
        youtubeId: "ZlTXvDkKS6E",
        thumbnail: "https://img.youtube.com/vi/ZlTXvDkKS6E/maxresdefault.jpg"
    },
    {
        id: "5",
        title: "A Essência da Igreja",
        preacher: "Pr. Eduardo Cicote",
        date: "2024-01-28",
        youtubeId: "85Qvo9T9Uec",
        thumbnail: "https://img.youtube.com/vi/85Qvo9T9Uec/maxresdefault.jpg"
    },
    {
        id: "6",
        title: "Natal na CESE 2023",
        preacher: "Igreja CESE",
        date: "2023-12-25",
        youtubeId: "RL-x-lxWGcw",
        thumbnail: "https://img.youtube.com/vi/RL-x-lxWGcw/maxresdefault.jpg"
    }
];
