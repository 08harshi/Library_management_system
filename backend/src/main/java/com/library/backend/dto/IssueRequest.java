package com.library.backend.dto;

import lombok.Data;

@Data
public class IssueRequest {
    private Long memberId;
    private Long bookId;
}
