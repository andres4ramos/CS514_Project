import { Input } from "antd";
import "./SearchBar.css"

const { Search } = Input;

export default function SearchBar({ onSearch }) {
	return (
		<Search
			className="search-bar"
			placeholder="Enter ingredients ..."
			allowClear
			enterButton="Search"
			size="large"
			classNames={{ button: { root: "fluent-button" } }}
			onSearch={onSearch}
		/>
	);
}
