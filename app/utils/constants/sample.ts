/**
 * Sample 도메인 상수 정의
 * 새로운 도메인의 상수를 정의할 때 이 파일을 참고하세요.
 */

/**
 * Sample 테이블 컬럼 타입
 */
export interface SampleTableColumnItem {
	key: string;
	label: string;
	sortable?: boolean;
	isHidden?: boolean;
}

/**
 * Sample 필터 키 타입
 */
export type SampleFilterKeys = 'name' | 'description' | 'status';

/**
 * Sample 테이블 필터 타입
 */
export interface SampleTableFilterInfo {
	key: SampleFilterKeys;
	label: string;
	placeholder: string;
	type?: 'text' | 'statusSelect';
}

/**
 * Sample 테이블 기본 컬럼 정의
 */
export const SAMPLE_TABLE_DEFAULT_COLUMNS: SampleTableColumnItem[] = [
	{ key: 'sampleId', label: 'ID', isHidden: true },
	{ key: 'name', label: 'Name', sortable: true },
	{ key: 'status', label: 'Status', sortable: true },
	{ key: 'createdAt', label: 'Created At', sortable: true },
	{ key: 'updatedAt', label: 'Updated At' },
	{ key: 'description', label: 'Description' },
];

/**
 * Sample 테이블 기본 필터 정의
 */
export const SAMPLE_TABLE_DEFAULT_FILTERS: SampleTableFilterInfo[] = [
	{ key: 'name', label: 'Name', placeholder: 'Name' },
	{ key: 'status', label: 'Status', placeholder: 'Status', type: 'statusSelect' },
	{ key: 'description', label: 'Description', placeholder: 'Description' },
];
