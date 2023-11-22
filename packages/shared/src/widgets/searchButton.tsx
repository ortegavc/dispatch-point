import { Spinner } from "./spinner";

interface ISearchButton {
    isSearching: boolean;
    handleClickSearch: () => void;
}

export const SearchButton = ({ isSearching, handleClickSearch }: ISearchButton) => {
    return (
        <>
            {isSearching ? (
                <Spinner />
            ) : (
                <button
                    type="button"
                    className="absolute top-1 left-2 flex h-6 w-6 items-center justify-center rounded-lg"
                    onClick={handleClickSearch}
                >
                    <svg
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="-ml-0.5 mr-1.5 h-5 w-5 fill-gray-400 hover:fill-gray-900"
                    >
                        <path d="M20.47 21.53a.75.75 0 1 0 1.06-1.06l-1.06 1.06Zm-9.97-4.28a6.75 6.75 0 0 1-6.75-6.75h-1.5a8.25 8.25 0 0 0 8.25 8.25v-1.5ZM3.75 10.5a6.75 6.75 0 0 1 6.75-6.75v-1.5a8.25 8.25 0 0 0-8.25 8.25h1.5Zm6.75-6.75a6.75 6.75 0 0 1 6.75 6.75h1.5a8.25 8.25 0 0 0-8.25-8.25v1.5Zm11.03 16.72-5.196-5.197-1.061 1.06 5.197 5.197 1.06-1.06Zm-4.28-9.97c0 1.864-.755 3.55-1.977 4.773l1.06 1.06A8.226 8.226 0 0 0 18.75 10.5h-1.5Zm-1.977 4.773A6.727 6.727 0 0 1 10.5 17.25v1.5a8.226 8.226 0 0 0 5.834-2.416l-1.061-1.061Z"></path>
                    </svg>
                </button>
            )}
        </>
    );
};
